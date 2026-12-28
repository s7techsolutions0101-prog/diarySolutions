package com.dairyfarm.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * The visitor's new message plus the earlier turns. The model keeps no memory between calls,
 * so the browser sends the conversation so far each time.
 */
public record ChatRequest(
        @NotBlank(message = "Please type a message") @Size(max = 1000, message = "Use up to 1000 characters") String message,
        @Valid @Size(max = 20, message = "Send at most the last 20 turns") List<ChatTurn> history) {}
