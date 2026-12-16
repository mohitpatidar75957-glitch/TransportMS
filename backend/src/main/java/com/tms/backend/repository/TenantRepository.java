package com.tms.backend.repository;

import com.tms.backend.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByCompanyCode(String companyCode);
    boolean existsByCompanyCode(String companyCode);
}
