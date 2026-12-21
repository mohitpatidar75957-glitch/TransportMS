package com.tms.backend.controller;

import com.tms.backend.entity.User;
import com.tms.backend.model.SubscriptionPlan;
import com.tms.backend.model.Tenant;
import com.tms.backend.repository.SubscriptionPlanRepository;
import com.tms.backend.repository.TenantRepository;
import com.tms.backend.repository.UserRepository;
import com.tms.backend.repository.VehicleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/saas")
@CrossOrigin(originPatterns = "*")
public class SaasAdminController {

    private final TenantRepository tenantRepository;
    private final SubscriptionPlanRepository planRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordEncoder passwordEncoder;

    public SaasAdminController(
            TenantRepository tenantRepository,
            SubscriptionPlanRepository planRepository,
            UserRepository userRepository,
            VehicleRepository vehicleRepository,
            PasswordEncoder passwordEncoder) {
        this.tenantRepository = tenantRepository;
        this.planRepository = planRepository;
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        List<Tenant> tenants = tenantRepository.findAll();
        List<SubscriptionPlan> plans = planRepository.findAll();

        long activeCount = tenants.stream().filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus())).count();
        long trialCount = tenants.stream().filter(t -> "TRIAL".equalsIgnoreCase(t.getStatus())).count();
        long suspendedCount = tenants.stream().filter(t -> "SUSPENDED".equalsIgnoreCase(t.getStatus())).count();

        double mrr = 0.0;
        double arr = 0.0;
        for (Tenant t : tenants) {
            if ("ACTIVE".equalsIgnoreCase(t.getStatus()) && t.getPlanId() != null) {
                SubscriptionPlan p = plans.stream().filter(pl -> pl.getId().equals(t.getPlanId())).findFirst().orElse(null);
                if (p != null && p.getMonthlyPrice() != null) {
                    boolean isAnnual = t.getExpiryDate() != null
                            && java.time.temporal.ChronoUnit.DAYS.between(LocalDateTime.now(), t.getExpiryDate()) > 60;
                    if (isAnnual) {
                        double annualPerMonth = (p.getAnnualPrice() != null && p.getAnnualPrice() > 0)
                                ? p.getAnnualPrice()
                                : p.getMonthlyPrice();
                        arr += annualPerMonth * 12;
                    } else {
                        mrr += p.getMonthlyPrice();
                    }
                }
            }
        }

        Map<String, Object> res = new HashMap<>();
        res.put("totalTenants", tenants.size());
        res.put("activeTenants", activeCount);
        res.put("trialTenants", trialCount);
        res.put("suspendedTenants", suspendedCount);
        res.put("totalVehicles", vehicleRepository.count());
        res.put("mrr", mrr);
        res.put("arr", arr);
        res.put("plansCount", plans.size());
        return ResponseEntity.ok(res);
    }

    @GetMapping("/tenants")
    public ResponseEntity<List<Tenant>> getAllTenants() {
        return ResponseEntity.ok(tenantRepository.findAll());
    }

    @PostMapping("/tenants")
    public ResponseEntity<?> createTenant(@RequestBody Map<String, Object> payload) {
        try {
            String companyName = String.valueOf(payload.getOrDefault("companyName", "")).trim();
            String companyCode = String.valueOf(payload.getOrDefault("companyCode", "")).trim().toUpperCase();
            String ownerName = String.valueOf(payload.getOrDefault("ownerName", "")).trim();
            String ownerEmail = String.valueOf(payload.getOrDefault("ownerEmail", "")).trim();
            String ownerPhone = String.valueOf(payload.getOrDefault("ownerPhone", "")).trim();
            String ownerPassword = String.valueOf(payload.getOrDefault("ownerPassword", "Admin@123"));
            String status = String.valueOf(payload.getOrDefault("status", "TRIAL")).toUpperCase();
            Long planId = payload.get("planId") != null ? Long.valueOf(String.valueOf(payload.get("planId"))) : null;

            if (companyName.isEmpty() || ownerEmail.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Company Name and Owner Email are required."));
            }
            if (companyCode.isEmpty()) {
                long nextNum = tenantRepository.count() + 1;
                do {
                    companyCode = String.format("CMP-%05d", nextNum++);
                } while (tenantRepository.findByCompanyCode(companyCode).isPresent());
            }
            if (tenantRepository.existsByCompanyCode(companyCode)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Company Code already exists."));
            }
            if (userRepository.findFirstByEmail(ownerEmail).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Owner email is already registered."));
            }

            SubscriptionPlan plan = planId != null ? planRepository.findById(planId).orElse(null) : null;

            Tenant tenant = new Tenant();
            tenant.setCompanyName(companyName);
            tenant.setCompanyCode(companyCode);
            tenant.setOwnerName(ownerName);
            tenant.setOwnerEmail(ownerEmail);
            tenant.setOwnerPhone(ownerPhone);
            tenant.setPlanId(plan != null ? plan.getId() : null);
            tenant.setStatus(status);
            tenant.setMaxVehicles(plan != null ? plan.getMaxVehicles() : 25);
            tenant.setMaxUsers(plan != null ? plan.getMaxUsers() : 10);
            tenant.setEnabledModules(plan != null ? plan.getEnabledModules() : "FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE");
            String billingCycle = payload.get("billingCycle") != null ? String.valueOf(payload.get("billingCycle")).toUpperCase() : "MONTHLY";
            tenant.setExpiryDate("TRIAL".equals(status) ? LocalDateTime.now().plusDays(14)
                    : ("ANNUAL".equals(billingCycle) ? LocalDateTime.now().plusYears(1) : LocalDateTime.now().plusDays(30)));
            Tenant savedTenant = tenantRepository.save(tenant);

            // Create fresh COMPANY_ADMIN user locked to this new tenantId
            User ownerUser = new User();
            ownerUser.setName(ownerName.isEmpty() ? companyName + " Admin" : ownerName);
            ownerUser.setEmail(ownerEmail);
            ownerUser.setPassword(passwordEncoder.encode(ownerPassword));
            ownerUser.setRole("COMPANY_ADMIN");
            ownerUser.setTenantId(savedTenant.getId());
            ownerUser.setCompanyName(companyName);
            if (!ownerPhone.isEmpty()) ownerUser.setPhone(ownerPhone);
            ownerUser.setJoinDate(java.time.LocalDate.now());
            userRepository.save(ownerUser);

            return ResponseEntity.ok(savedTenant);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PatchMapping("/tenants/{id}/status")
    public ResponseEntity<?> updateTenantStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return tenantRepository.findById(id).map(t -> {
            String newStatus = body.getOrDefault("status", t.getStatus()).toUpperCase();
            t.setStatus(newStatus);
            t.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(tenantRepository.save(t));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/tenants/{id}/modules")
    public ResponseEntity<?> updateTenantModules(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return tenantRepository.findById(id).map(t -> {
            t.setEnabledModules(body.getOrDefault("enabledModules", ""));
            t.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(tenantRepository.save(t));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/tenants/{id}")
    public ResponseEntity<?> editTenantDetails(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return tenantRepository.findById(id).map(t -> {
            if (body.get("companyName") != null) {
                t.setCompanyName(String.valueOf(body.get("companyName")));
            }
            if (body.get("ownerName") != null) {
                t.setOwnerName(String.valueOf(body.get("ownerName")));
            }
            if (body.get("planId") != null && !String.valueOf(body.get("planId")).isEmpty()) {
                Long planId = Long.valueOf(String.valueOf(body.get("planId")));
                t.setPlanId(planId);
                planRepository.findById(planId).ifPresent(p -> {
                    if (body.get("maxVehicles") == null) {
                        t.setMaxVehicles(p.getMaxVehicles());
                    }
                    t.setMaxUsers(p.getMaxUsers());
                });
            }
            if (body.get("maxVehicles") != null && !String.valueOf(body.get("maxVehicles")).isEmpty()) {
                t.setMaxVehicles(Integer.valueOf(String.valueOf(body.get("maxVehicles"))));
            }
            if (body.get("expiryDate") != null && !String.valueOf(body.get("expiryDate")).isEmpty()) {
                String expStr = String.valueOf(body.get("expiryDate"));
                if (expStr.length() == 10) {
                    t.setExpiryDate(LocalDateTime.parse(expStr + "T23:59:59"));
                } else {
                    t.setExpiryDate(LocalDateTime.parse(expStr));
                }
            }
            return ResponseEntity.ok(tenantRepository.save(t));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/tenants/{id}/renew")
    public ResponseEntity<?> renewTenant(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String cycle = (body != null && body.get("cycle") != null) ? body.get("cycle").toUpperCase() : "MONTHLY";
        return tenantRepository.findById(id).map(t -> {
            LocalDateTime base = (t.getExpiryDate() != null && t.getExpiryDate().isAfter(LocalDateTime.now()))
                    ? t.getExpiryDate()
                    : LocalDateTime.now();
            t.setExpiryDate("ANNUAL".equals(cycle) ? base.plusYears(1) : base.plusDays(30));
            t.setStatus("ACTIVE");
            t.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(tenantRepository.save(t));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/tenants/{id}")
    public ResponseEntity<?> deleteTenant(@PathVariable Long id) {
        if (!tenantRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        tenantRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlan>> getAllPlans() {
        return ResponseEntity.ok(planRepository.findAll());
    }

    @PostMapping("/plans")
    public ResponseEntity<?> createPlan(@RequestBody SubscriptionPlan plan) {
        try {
            if (plan.getCode() == null || plan.getCode().isBlank()) {
                plan.setCode(plan.getName().toUpperCase().replaceAll("\\s+", "_"));
            } else {
                plan.setCode(plan.getCode().toUpperCase().trim());
            }
            if (plan.getAnnualPrice() == null && plan.getMonthlyPrice() != null) {
                plan.setAnnualPrice(plan.getMonthlyPrice() * 0.8);
            }
            return ResponseEntity.ok(planRepository.save(plan));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/plans/{id}")
    public ResponseEntity<?> updatePlan(@PathVariable Long id, @RequestBody SubscriptionPlan updated) {
        return planRepository.findById(id).map(plan -> {
            if (updated.getName() != null) plan.setName(updated.getName());
            if (updated.getCode() != null) plan.setCode(updated.getCode().toUpperCase());
            if (updated.getMonthlyPrice() != null) plan.setMonthlyPrice(updated.getMonthlyPrice());
            if (updated.getAnnualPrice() != null) plan.setAnnualPrice(updated.getAnnualPrice());
            if (updated.getMaxVehicles() != null) plan.setMaxVehicles(updated.getMaxVehicles());
            if (updated.getMaxUsers() != null) plan.setMaxUsers(updated.getMaxUsers());
            if (updated.getEnabledModules() != null) plan.setEnabledModules(updated.getEnabledModules());
            return ResponseEntity.ok(planRepository.save(plan));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<?> deletePlan(@PathVariable Long id) {
        if (!planRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        planRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
