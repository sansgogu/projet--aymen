package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.CreateReviewRequest;
import tn.covoitcampus.api.dto.ReviewOpportunityResponse;
import tn.covoitcampus.api.dto.TripReviewResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.TripReviewService;

@RestController
@RequestMapping("/api/reviews")
public class TripReviewController {
    private final TripReviewService reviews;

    public TripReviewController(TripReviewService reviews) { this.reviews = reviews; }

    @GetMapping("/opportunities")
    public List<ReviewOpportunityResponse> opportunities(@AuthenticationPrincipal AuthPrincipal actor) {
        return reviews.opportunities(actor.id(), actor.role());
    }

    @GetMapping("/received")
    public List<TripReviewResponse> received(@AuthenticationPrincipal AuthPrincipal actor) {
        return reviews.received(actor.id());
    }

    @PostMapping
    public TripReviewResponse create(@AuthenticationPrincipal AuthPrincipal actor, @Valid @RequestBody CreateReviewRequest request) {
        return reviews.create(actor.id(), request);
    }
}
