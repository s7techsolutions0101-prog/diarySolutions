package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.dto.ChatReply;
import com.dairyfarm.dto.ChatRequest;
import com.dairyfarm.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    /** Public: visitors can ask about products without signing in. Only catalogue data reaches the model. */
    @PostMapping
    public ApiResponse<ChatReply> chat(@Valid @RequestBody ChatRequest request) {
        return ApiResponse.ok(chatService.reply(request));
    }
}
