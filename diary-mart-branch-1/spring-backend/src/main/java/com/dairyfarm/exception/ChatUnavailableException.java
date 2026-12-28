package com.dairyfarm.exception;

/** The local Ollama server could not be reached or failed to answer. */
public class ChatUnavailableException extends RuntimeException {
    public ChatUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
