package com.tms.backend.config;

import com.tms.backend.entity.User;
import com.tms.backend.model.SubscriptionPlan;
import com.tms.backend.model.Tenant;
import com.tms.backend.repository.SubscriptionPlanRepository;
import com.tms.backend.repository.TenantRepository;
import com.tms.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@Order(1)
public class SaasDataInitializer implements CommandLineRunner {

    private final SubscriptionPlanRepository planRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public SaasDataInitializer(
            SubscriptionPlanRepository planRepository,
            TenantRepository tenantRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.planRepository = planRepository;
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        SubscriptionPlan enterprisePlan = null;

        if (planRepository.count() == 0) {
            SubscriptionPlan essential = new SubscriptionPlan();
            essential.setCode("ESSENTIAL");
            essential.setName("Essential");
            essential.setMonthlyPrice(12000.0);
            essential.setAnnualPrice(9600.0);
            essential.setMaxVehicles(25);
            essential.setMaxUsers(10);
            essential.setEnabledModules("FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE");
            planRepository.save(essential);

            SubscriptionPlan operations = new SubscriptionPlan();
            operations.setCode("OPERATIONS");
            operations.setName("Operations");
            operations.setMonthlyPrice(28000.0);
            operations.setAnnualPrice(22400.0);
            operations.setMaxVehicles(100);
            operations.setMaxUsers(50);
            operations.setEnabledModules("FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST");
            planRepository.save(operations);

            SubscriptionPlan enterprise = new SubscriptionPlan();
            enterprise.setCode("ENTERPRISE");
            enterprise.setName("Enterprise");
            enterprise.setMonthlyPrice(0.0);
            enterprise.setAnnualPrice(0.0);
            enterprise.setMaxVehicles(-1);
            enterprise.setMaxUsers(-1);
            enterprise.setEnabledModules("FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST,API");
            enterprisePlan = planRepository.save(enterprise);
        } else {
            enterprisePlan = planRepository.findByCode("ENTERPRISE").orElse(null);
        }

        if (tenantRepository.findByCompanyCode("CODERVU-INFOTECH").isEmpty()) {
            Tenant superAdminTenant = new Tenant();
            superAdminTenant.setCompanyName("Codervu infotech");
            superAdminTenant.setCompanyCode("CODERVU-INFOTECH");
            superAdminTenant.setOwnerName("Super Admin");
            superAdminTenant.setOwnerEmail("superadmin@tms.com");
            superAdminTenant.setOwnerPhone("07803962479");
            superAdminTenant.setPlanId(enterprisePlan != null ? enterprisePlan.getId() : null);
            superAdminTenant.setStatus("ACTIVE");
            superAdminTenant.setMaxVehicles(100);
            superAdminTenant.setMaxUsers(50);
            superAdminTenant.setEnabledModules("FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST,API");
            superAdminTenant.setExpiryDate(LocalDateTime.now().plusMonths(1));
            tenantRepository.save(superAdminTenant);
        }

        if (tenantRepository.count() == 0) {
            Tenant defaultTenant = new Tenant();
            defaultTenant.setCompanyName("CoderVu Logistics");
            defaultTenant.setCompanyCode("CODERVU-001");
            defaultTenant.setOwnerName("Super Admin");
            defaultTenant.setOwnerEmail("info@codervu.com");
            defaultTenant.setOwnerPhone("+91 7987880769");
            defaultTenant.setPlanId(enterprisePlan != null ? enterprisePlan.getId() : null);
            defaultTenant.setStatus("ACTIVE");
            defaultTenant.setMaxVehicles(100);
            defaultTenant.setMaxUsers(50);
            defaultTenant.setEnabledModules("FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST,API");
            defaultTenant.setExpiryDate(LocalDateTime.now().plusMonths(1));
            tenantRepository.save(defaultTenant);
        } else {
            tenantRepository.findByCompanyCode("CODERVU-001").ifPresent(t -> {
                boolean changed = false;
                if ("CoderVu Logistics (Default)".equals(t.getCompanyName())) {
                    t.setCompanyName("CoderVu Logistics");
                    changed = true;
                }
                if (t.getMaxVehicles() != null && t.getMaxVehicles() == -1) {
                    t.setMaxVehicles(100);
                    changed = true;
                }
                if (t.getExpiryDate() != null && t.getExpiryDate().isAfter(LocalDateTime.now().plusMonths(2))) {
                    t.setExpiryDate(LocalDateTime.now().plusMonths(1));
                    changed = true;
                }
                if (changed) {
                    tenantRepository.save(t);
                }
            });
        }

        // Seed designated SaaS Master Admin account (saasadmin@codervu.com / Codervu)
        if (userRepository.findFirstByEmail("saasadmin@codervu.com").isEmpty()) {
            User saasAdmin = new User();
            saasAdmin.setName("SaaS Master Admin");
            saasAdmin.setEmail("saasadmin@codervu.com");
            saasAdmin.setPassword(passwordEncoder.encode("Codervu"));
            saasAdmin.setRole("SUPER_ADMIN");
            saasAdmin.setTenantId(1L);
            userRepository.save(saasAdmin);
        }
    }
}
