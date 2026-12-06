package com.flashcard.service;

import com.flashcard.model.Flashcard;
import com.flashcard.model.FlashcardJob;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service responsible for the asynchronous processing of flashcards.
 * It coordinates text extraction and (eventually) LLM generation.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FlashcardService {

    private final ParserService parserService;
    private final TextCleaningService textCleaningService;
    private final JobService jobService;
    private final GeminiService geminiService;
    private final FlashcardValidationService flashcardValidationService;
    private final DeckPersistenceService deckPersistenceService;

    /**
     * The core background task.
     *
     * @Async tells Spring to run this in a separate thread.
     */
    @Async
    public void processFlashcards(String jobId, byte[] fileContent) {
        log.info("Starting background processing for job: {}", jobId);

        // 1. Retrieve the job from Redis
        FlashcardJob job = jobService.getJob(jobId);
        if (job == null) {
            log.error("Cannot process job: {} - not found in Redis", jobId);
            return;
        }

        try {
            // 2. Update status to PROCESSING
            job.setStatus("PROCESSING");
            job.setProgress(1);
            jobService.updateJob(job);

            // 3. Extract text from the document
            log.info("Parsing document for job: {}", jobId);
            String text = textCleaningService.clean(
                    parserService.parseDocument(job.getFileName(), fileContent));

            // 4. Update progress
            log.info("Extraction complete for job: {}. Length: {} chars.", jobId, text.length());


            log.info("Sending extracted text to Gemini for job: {}", jobId);
            List<Flashcard> flashCards = geminiService.generateFlashcards(text);
            log.info("Generated {} flashcards for job: {}", flashCards.size(), jobId);
            List<Flashcard> validatedFlashCards = flashcardValidationService.validate(flashCards);
            log.info("Validation retained {} of {} flashcards for job: {}. Dropped: {}",
                    validatedFlashCards.size(), flashCards.size(), jobId,
                    flashCards.size() - validatedFlashCards.size());

            log.info("Saving validated cards to PostgreSQL for job: {}", jobId);
            deckPersistenceService.saveDeck(jobId, job.getFileName(), validatedFlashCards);
            log.info("Flashcard counts for job: {}. Generated: {}, retained: {}, dropped: {}, saved: {}",
                    jobId, flashCards.size(), validatedFlashCards.size(),
                    flashCards.size() - validatedFlashCards.size(), validatedFlashCards.size());

            // 5. Mark as COMPLETED (for now)
            job.setStatus("COMPLETED");
            job.setProgress(2);
            jobService.updateJob(job);

        } catch (Exception e) {
            log.error("Error processing job: " + jobId, e);

            // 6. Update status to FAILED so the user knows what happened
            job.setStatus("FAILED");
            job.setError(e.getMessage());
            jobService.updateJob(job);
        }
    }
}
