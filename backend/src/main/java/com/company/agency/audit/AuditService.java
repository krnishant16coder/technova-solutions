package com.company.agency.audit;

import com.company.agency.common.web.RequestUtils;
import com.company.agency.security.UserPrincipal;
import com.company.agency.user.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    private final AuditLogRepository repository;

    public AuditService(AuditLogRepository repository) {
        this.repository = repository;
    }

    public void log(String action, String entityType, String entityId, Map<String, Object> details) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal principal) {
            write(principal.getId(), principal.getEmail(), action, entityType, entityId, details);
        } else {
            write(null, null, action, entityType, entityId, details);
        }
    }

    public void log(User actor, String action, String entityType, String entityId, Map<String, Object> details) {
        write(actor.getId(), actor.getEmail(), action, entityType, entityId, details);
    }

    public void logAnonymous(String action, String entityType, String entityId, Map<String, Object> details) {
        write(null, null, action, entityType, entityId, details);
    }

    private void write(java.util.UUID actorId, String actorEmail, String action, String entityType,
                       String entityId, Map<String, Object> details) {
        try {
            AuditLog entry = new AuditLog();
            entry.setActorId(actorId);
            entry.setActorEmail(actorEmail);
            entry.setAction(action);
            entry.setEntityType(entityType);
            entry.setEntityId(entityId);
            entry.setDetails(details);
            entry.setIpAddress(RequestUtils.currentIp());
            repository.save(entry);
        } catch (Exception ex) {
            // Auditing must never prevent the business operation from completing.
            log.warn("Could not write audit log for {} {}: {}", entityType, entityId, ex.getMessage());
        }
    }
}
