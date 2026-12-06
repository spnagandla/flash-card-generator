package com.flashcard.service;

import com.flashcard.model.Flashcard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class GeminiService {

    private static final String SYSTEM_PROMPT = loadPrompt("prompts/flashcard-system.txt");

    private final ObjectProvider<ChatClient.Builder> chatClientBuilderProvider;

    @Value("${gemini.api.key:}")
    private String apiKey;

    public List<Flashcard> generateFlashcards(String text) throws Exception {
        log.info("Requesting Expert Tutor flashcards from Gemini...");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is missing. Check Infisical setup.");
        }

        String userPrompt = String.format("""
                <document>
                %s
                </document>
                """, text);

        try {
            ChatClient.Builder chatClientBuilder = chatClientBuilderProvider.getIfAvailable();
            if (chatClientBuilder == null) {
                throw new IllegalStateException("Spring AI ChatClient is not configured. Check Spring AI model settings.");
            }

            List<Flashcard> flashcards = chatClientBuilder
                    .build()
                    .prompt()
                    .system(SYSTEM_PROMPT)
                    .user(userPrompt)
                    .call()
                    .entity(new ParameterizedTypeReference<>() {
                    });

            if (flashcards == null || flashcards.isEmpty()) {
                throw new IllegalStateException("Gemini response did not contain generated flashcards.");
            }

            log.info("Successfully received {} flashcards from Gemini.", flashcards.size());
            return flashcards;
        } catch (Exception e) {
            log.error("Gemini API call failed", e);
            throw e;
        }
    }

    private static String loadPrompt(String path) {
        try (var in = new ClassPathResource(path).getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Could not load prompt file: " + path, e);
        }
    }

}
