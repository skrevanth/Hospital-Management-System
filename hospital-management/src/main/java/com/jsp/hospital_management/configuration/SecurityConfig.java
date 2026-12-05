
package com.jsp.hospital_management.configuration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.jsp.hospital_management.exception.CustomAuthenticationEntryPoint;
import com.jsp.hospital_management.exception.CustomAccessDeniedHandler;
import com.jsp.hospital_management.filter.JwtAuthenticationFilter;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
@Configuration
public class SecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtAuthenticationFilter,
			CustomAuthenticationEntryPoint authenticationEntryPoint, CustomAccessDeniedHandler accessDeniedHandler)
			throws Exception {

		http.csrf(AbstractHttpConfigurer::disable)

				.cors(Customizer.withDefaults())

				.authorizeHttpRequests(auth -> auth

						// Allow browser CORS preflight requests
						.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

						// Public endpoints
						.requestMatchers("/users/register", "/users/register-doctor", "/users/login",
								"/users/forgot-password/check-email", "/users/forgot-password/reset")
						.permitAll()

						// Admin dashboard
						.requestMatchers("/admin/dashboard/**").hasRole("ADMIN")

						// Doctor dashboard
						.requestMatchers("/doctor/dashboard/**").hasRole("DOCTOR")

						// Patient dashboard
						.requestMatchers("/patient/dashboard/**").hasRole("PATIENT")

						// Appointment access
						.requestMatchers(HttpMethod.GET, "/appointments/doctors/*/booked-slots").hasRole("PATIENT")
						.requestMatchers(HttpMethod.POST, "/appointments").hasRole("PATIENT")
						.requestMatchers(HttpMethod.GET, "/appointments/doctors/**").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.GET, "/appointments/patients/**").hasRole("PATIENT")
						.requestMatchers(HttpMethod.PUT, "/appointments/*/status").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.PUT, "/appointments/*/reschedule").hasRole("PATIENT")

						// Admin access
						.requestMatchers(HttpMethod.PUT, "/appointments/admin/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.GET, "/patients/admin").hasRole("ADMIN")
						.requestMatchers(HttpMethod.GET, "/appointments/admin").hasRole("ADMIN")

						// Doctor access
						.requestMatchers(HttpMethod.POST, "/doctors").hasRole("ADMIN")
						.requestMatchers(HttpMethod.GET, "/doctors", "/doctors/**").authenticated()

						// User access
						.requestMatchers(HttpMethod.GET, "/users/getUsers").hasRole("ADMIN")

						// Patient access
						.requestMatchers(HttpMethod.POST, "/patients").hasRole("PATIENT")
						.requestMatchers(HttpMethod.GET, "/patients/profile").hasRole("PATIENT")
						.requestMatchers(HttpMethod.PUT, "/patients/profile").hasRole("PATIENT")

						// Medical history
						.requestMatchers(HttpMethod.POST, "/medical-history").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.GET, "/medical-history/patient/**").hasAnyRole("PATIENT", "DOCTOR")

						// Medical records
						.requestMatchers(HttpMethod.POST, "/medical-records").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.GET, "/medical-records/patient/**").hasAnyRole("PATIENT", "DOCTOR")
						.requestMatchers(HttpMethod.GET, "/medical-records/*").hasAnyRole("PATIENT", "DOCTOR")

						// Prescriptions
						.requestMatchers(HttpMethod.POST, "/prescriptions").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.GET, "/prescriptions/**").hasAnyRole("DOCTOR", "PATIENT")

						// Notifications
						.requestMatchers(HttpMethod.POST, "/notifications").hasRole("ADMIN")
						.requestMatchers(HttpMethod.GET, "/notifications/**").hasAnyRole("ADMIN", "DOCTOR", "PATIENT")
						.requestMatchers(HttpMethod.PUT, "/notifications/*/read")
						.hasAnyRole("ADMIN", "DOCTOR", "PATIENT")

						// Reviews
						.requestMatchers(HttpMethod.POST, "/reviews").hasRole("PATIENT")
						.requestMatchers(HttpMethod.GET, "/reviews/doctor/**").hasAnyRole("ADMIN", "DOCTOR", "PATIENT")
						.requestMatchers(HttpMethod.GET, "/reviews/patient/**").hasAnyRole("DOCTOR", "PATIENT")

						// Doctor availability
						.requestMatchers(HttpMethod.POST, "/doctor-availability").hasRole("DOCTOR")
						.requestMatchers(HttpMethod.GET, "/doctor-availability/**")
						.hasAnyRole("ADMIN", "DOCTOR", "PATIENT")

						// All other endpoints
						.anyRequest().authenticated())

				// Custom 401 and 403 handling
				.exceptionHandling(exception -> exception.authenticationEntryPoint(authenticationEntryPoint)
						.accessDeniedHandler(accessDeniedHandler))

				// Stateless JWT authentication
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

				// JWT filter
				.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}
	@Bean
	public CorsConfigurationSource corsConfigurationSource() {

	    CorsConfiguration configuration = new CorsConfiguration();

	    configuration.setAllowedOrigins(
	            List.of("https://hospital-management-system-lac-two.vercel.app"));

	    configuration.setAllowedMethods(
	            List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));

	    configuration.setAllowedHeaders(
	            List.of("Authorization", "Content-Type", "Accept", "Origin"));

	    configuration.setAllowCredentials(true);

	    configuration.setMaxAge(3600L);

	    UrlBasedCorsConfigurationSource source =
	            new UrlBasedCorsConfigurationSource();

	    source.registerCorsConfiguration("/**", configuration);

	    return source;
	}
}
