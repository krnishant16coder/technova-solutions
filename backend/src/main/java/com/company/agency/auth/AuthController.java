package com.company.agency.auth;

import com.company.agency.auth.dto.AuthResponse;
import com.company.agency.auth.dto.LoginRequest;
import com.company.agency.auth.dto.UserResponse;
import com.company.agency.common.ApiResponse;
import com.company.agency.common.exception.UnauthorizedException;
import com.company.agency.common.web.RequestUtils;
import com.company.agency.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Administrator sign-in, session refresh and sign-out")
public class AuthController {

    private final AuthService authService;
    private final CookieService cookieService;

    public AuthController(AuthService authService, CookieService cookieService) {
        this.authService = authService;
        this.cookieService = cookieService;
    }

    @PostMapping("/login")
    @Operation(summary = "Sign in as an administrator")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request,
                                                           HttpServletRequest servletRequest,
                                                           @RequestHeader(value = "User-Agent", required = false) String userAgent) {
        AuthResult result = authService.login(request, RequestUtils.clientIp(servletRequest), userAgent);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookieService.createRefreshCookie(result.refreshToken()).toString())
                .body(ApiResponse.ok(toResponse(result), "Signed in successfully."));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate the refresh token and issue a new access token")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @CookieValue(value = CookieService.REFRESH_COOKIE, required = false) String refreshToken,
            HttpServletRequest servletRequest,
            @RequestHeader(value = "User-Agent", required = false) String userAgent) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new UnauthorizedException("Your session has expired. Please sign in again.");
        }
        AuthResult result = authService.refresh(refreshToken, RequestUtils.clientIp(servletRequest), userAgent);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookieService.createRefreshCookie(result.refreshToken()).toString())
                .body(ApiResponse.ok(toResponse(result)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the current refresh token and clear the cookie")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(value = CookieService.REFRESH_COOKIE, required = false) String refreshToken) {
        authService.logout(refreshToken);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookieService.clearRefreshCookie().toString())
                .body(ApiResponse.message("Signed out."));
    }

    @GetMapping("/me")
    @Operation(summary = "Return the authenticated administrator")
    public ApiResponse<UserResponse> me(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication is required.");
        }
        return ApiResponse.ok(authService.me(principal.getId()));
    }

    private AuthResponse toResponse(AuthResult result) {
        return new AuthResponse(result.accessToken(), result.expiresIn(), result.user());
    }
}
