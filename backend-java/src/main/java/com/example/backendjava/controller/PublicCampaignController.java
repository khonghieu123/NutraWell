package com.example.backendjava.controller;

import com.example.backendjava.dto.CampaignDTO;
import com.example.backendjava.entity.Campaign;
import com.example.backendjava.repository.CampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/campaigns")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class PublicCampaignController {

    private final CampaignRepository campaignRepository;

    @GetMapping
    public ResponseEntity<List<CampaignDTO>> getActiveCampaigns() {
        List<Campaign> campaigns = campaignRepository.findByStatusOrderByCreatedAtDesc("ACTIVE");
        
        List<CampaignDTO> result = campaigns.stream().map(c -> CampaignDTO.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .productName(c.getProductName())
                .productId(c.getProductId())
                .originalPrice(c.getOriginalPrice())
                .salePrice(c.getSalePrice())
                .discount(c.getDiscount())
                .startDate(c.getStartDate())
                .endDate(c.getEndDate())
                .status(c.getStatus())
                .bannerColor(c.getBannerColor())
                .build()
        ).collect(Collectors.toList());
        
        return ResponseEntity.ok(result);
    }
}
