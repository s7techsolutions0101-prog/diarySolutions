package com.dairyfarm.service;

import com.dairyfarm.dto.ChatReply;
import com.dairyfarm.dto.ChatRequest;

public interface ChatService {
    ChatReply reply(ChatRequest request);
}
