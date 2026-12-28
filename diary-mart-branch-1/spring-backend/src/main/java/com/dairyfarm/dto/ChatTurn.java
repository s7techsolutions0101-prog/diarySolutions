package com.dairyfarm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** One earlier line of the conversation. Only "user" and "assistant" are accepted, never "system". */
public record ChatTurn(
        @NotBlank @Pattern(regexp = "user|assistant", message = "Role must be user or assistant") String role,
        @NotBlank @Size(max = 2000) String content) {}
