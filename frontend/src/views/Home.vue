<template>
  <div class="landing-page">
    <!-- Aurora Gradient Backgrounds -->
    <div class="aurora-bg">
      <div class="aurora aurora-1"></div>
      <div class="aurora aurora-2"></div>
      <div class="aurora aurora-3"></div>
      <div class="aurora aurora-4"></div>
    </div>

    <!-- Floating Particles -->
    <div class="particles">
      <div class="particle particle-1"></div>
      <div class="particle particle-2"></div>
      <div class="particle particle-3"></div>
      <div class="particle particle-4"></div>
      <div class="particle particle-5"></div>
      <div class="particle particle-6"></div>
    </div>

    <!-- Hero Section with Trip Planner -->
    <section class="hero-section">
      <div class="hero-content">
        <div class="hero-badge">
          <span class="badge-icon">✈️</span>
          <span>AI-Powered Travel Planning</span>
        </div>
        <h1 class="hero-title">
          Discover Your Next
          <span class="title-gradient">Adventure</span>
        </h1>
        <p class="hero-subtitle">
          Create personalized travel itineraries with our AI assistant. 
          Explore breathtaking destinations, plan effortlessly, and make memories that last a lifetime.
        </p>
        
        <!-- Trip Planner Form -->
        <a-card class="planner-card" :bordered="false">
          <a-form
            :model="formData"
            layout="vertical"
            @finish="handleSubmit"
            class="trip-planner-form"
          >
            <!-- Destination and Dates Row -->
            <a-row :gutter="24" class="form-row">
              <a-col :xs="24" :sm="12" :md="6">
                <a-form-item name="city" :rules="[{ required: true, message: 'Please enter destination city' }]">
                  <template #label>
                    <span class="form-label">
                      <LocationIcon /> Destination
                    </span>
                  </template>
                  <a-input
                    v-model:value="formData.city"
                    placeholder="e.g., Tokyo, Paris, Bali"
                    size="large"
                    class="custom-input"
                  >
                    <template #prefix>
                      <span class="input-icon">🏙️</span>
                    </template>
                  </a-input>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="6">
                <a-form-item name="start_date" :rules="[{ required: true, message: 'Please select start date' }]">
                  <template #label>
                    <span class="form-label">
                      <CalendarIcon /> Start Date
                    </span>
                  </template>
                  <a-date-picker
                    v-model:value="formData.start_date"
                    style="width: 100%"
                    size="large"
                    class="custom-input"
                    placeholder="Select date"
                    :disabled-date="disabledStartDate"
                  />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="6">
                <a-form-item name="end_date" :rules="[{ required: true, message: 'Please select end date' }]">
                  <template #label>
                    <span class="form-label">
                      <CalendarIcon /> End Date
                    </span>
                  </template>
                  <a-date-picker
                    v-model:value="formData.end_date"
                    style="width: 100%"
                    size="large"
                    class="custom-input"
                    placeholder="Select date"
                    :disabled-date="disabledEndDate"
                  />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="6">
                <a-form-item>
                  <template #label>
                    <span class="form-label">
                      <ClockIcon /> Duration
                    </span>
                  </template>
                  <div class="days-display">
                    <span class="days-value">{{ formData.travel_days }}</span>
                    <span class="days-unit">Days</span>
                  </div>
                </a-form-item>
              </a-col>
            </a-row>

            <!-- Preferences Row -->
            <a-row :gutter="24" class="form-row">
              <a-col :xs="24" :sm="12" :md="8">
                <a-form-item name="transportation">
                  <template #label>
                    <span class="form-label">
                      <TransportIcon /> Transportation
                    </span>
                  </template>
                  <a-select v-model:value="formData.transportation" size="large" class="custom-select">
                    <a-select-option value="公共交通">
                      <span class="option-icon">🚇</span> Public Transport
                    </a-select-option>
                    <a-select-option value="自驾">
                      <span class="option-icon">🚗</span> Self-Drive
                    </a-select-option>
                    <a-select-option value="步行">
                      <span class="option-icon">🚶</span> Walking
                    </a-select-option>
                    <a-select-option value="混合">
                      <span class="option-icon">🔀</span> Mixed
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8">
                <a-form-item name="accommodation">
                  <template #label>
                    <span class="form-label">
                      <HotelIcon /> Accommodation
                    </span>
                  </template>
                  <a-select v-model:value="formData.accommodation" size="large" class="custom-select">
                    <a-select-option value="经济型酒店">
                      <span class="option-icon">💰</span> Budget Hotels
                    </a-select-option>
                    <a-select-option value="舒适型酒店">
                      <span class="option-icon">🏨</span> Comfort Hotels
                    </a-select-option>
                    <a-select-option value="豪华酒店">
                      <span class="option-icon">⭐</span> Luxury Hotels
                    </a-select-option>
                    <a-select-option value="民宿">
                      <span class="option-icon">🏡</span> Vacation Rentals
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="24" :md="8">
                <a-form-item name="preferences">
                  <template #label>
                    <span class="form-label">
                      <StarIcon /> Travel Preferences
                    </span>
                  </template>
                  <div class="preference-tags">
                    <a-checkbox-group v-model:value="formData.preferences" class="custom-checkbox-group">
                      <a-checkbox value="历史文化" class="preference-tag">
                        <span class="tag-icon">🏛️</span> History
                      </a-checkbox>
                      <a-checkbox value="自然风光" class="preference-tag">
                        <span class="tag-icon">🏞</span> Nature
                      </a-checkbox>
                      <a-checkbox value="美食" class="preference-tag">
                        <span class="tag-icon">🍜</span> Food
                      </a-checkbox>
                      <a-checkbox value="购物" class="preference-tag">
                        <span class="tag-icon">🛍️</span> Shopping
                      </a-checkbox>
                    </a-checkbox-group>
                  </div>
                </a-form-item>
              </a-col>
            </a-row>

            <!-- Additional Requirements -->
            <a-form-item name="free_text_input">
              <a-textarea
                v-model:value="formData.free_text_input"
                placeholder="Tell us more about your dream trip... Any special requirements, accessibility needs, or must-see attractions!"
                :rows="3"
                size="large"
                class="custom-textarea"
              />
            </a-form-item>

            <!-- Submit Button -->
            <a-form-item>
              <a-button
                type="primary"
                html-type="submit"
                :loading="loading"
                size="large"
                block
                class="submit-button"
              >
                <template v-if="!loading">
                  <span class="button-icon">🚀</span>
                  <span>Plan My Dream Trip</span>
                </template>
                <template v-else>
                  <span>Creating Your Itinerary...</span>
                </template>
              </a-button>
            </a-form-item>

            <!-- Loading Progress -->
            <a-form-item v-if="loading">
              <div class="loading-container">
                <a-progress
                  :percent="loadingProgress"
                  status="active"
                  :stroke-color="{
                    '0%': '#FF6B6B',
                    '50%': '#4ECDC4',
                    '100%': '#45B7D1',
                  }"
                  :stroke-width="8"
                />
                <p class="loading-status">{{ loadingStatus }}</p>
              </div>
            </a-form-item>
          </a-form>
        </a-card>
      </div>

      <!-- Scroll Indicator -->
      <div class="scroll-indicator">
        <div class="mouse">
          <div class="wheel"></div>
        </div>
        <span>Scroll to explore</span>
      </div>
    </section>

    <!-- Destination Showcase Section -->
    <section class="destinations-section">
      <div class="section-container">
        <div class="section-header">
          <span class="section-badge">Popular Destinations</span>
          <h2 class="section-title">
            Explore <span class="title-accent">Breathtaking</span> Places
          </h2>
          <p class="section-subtitle">
            Handpicked destinations that will take your breath away
          </p>
        </div>

        <div class="destinations-grid">
          <!-- Tokyo -->
          <div class="destination-card tokyo" @click="selectDestination('Tokyo')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">Asia</span>
              <h3 class="destination-name">Tokyo, Japan</h3>
              <p class="destination-tagline">Where tradition meets futuristic innovation</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 2,847 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.9 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>

          <!-- Santorini -->
          <div class="destination-card santorini" @click="selectDestination('Santorini')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">Europe</span>
              <h3 class="destination-name">Santorini, Greece</h3>
              <p class="destination-tagline">Iconic white buildings with stunning sunsets</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 3,156 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.8 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>

          <!-- Bali -->
          <div class="destination-card bali" @click="selectDestination('Bali')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">Southeast Asia</span>
              <h3 class="destination-name">Bali, Indonesia</h3>
              <p class="destination-tagline">Tropical paradise with vibrant culture</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 4,521 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.7 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>

          <!-- Machu Picchu -->
          <div class="destination-card machu" @click="selectDestination('Machu Picchu')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">South America</span>
              <h3 class="destination-name">Machu Picchu, Peru</h3>
              <p class="destination-tagline">Ancient wonder amidst cloud forests</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 2,234 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.9 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>

          <!-- Paris -->
          <div class="destination-card paris" @click="selectDestination('Paris')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">Europe</span>
              <h3 class="destination-name">Paris, France</h3>
              <p class="destination-tagline">City of lights, love, and masterpieces</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 5,892 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.6 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>

          <!-- Maldives -->
          <div class="destination-card maldives" @click="selectDestination('Maldives')">
            <div class="card-overlay"></div>
            <div class="card-content">
              <span class="destination-region">Indian Ocean</span>
              <h3 class="destination-name">Maldives</h3>
              <p class="destination-tagline">Crystal clear waters and overwater villas</p>
              <div class="destination-stats">
                <span class="stat">
                  <span class="stat-icon">📸</span> 3,678 spots
                </span>
                <span class="stat">
                  <span class="stat-icon">⭐</span> 4.8 rating
                </span>
              </div>
              <a-button class="explore-btn">Explore →</a-button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Booking Preview Section -->
    <section class="booking-preview-section">
      <div class="section-container">
        <a-row :gutter="48" align="middle">
          <a-col :xs="24" :lg="12">
            <div class="preview-content">
              <span class="section-badge">Smart Booking</span>
              <h2 class="section-title">
                Your Trip, <span class="title-accent">Perfectly Planned</span>
              </h2>
              <p class="section-subtitle">
                Our AI analyzes thousands of options to create your perfect itinerary
              </p>

              <div class="preview-features">
                <div class="feature-item">
                  <div class="feature-icon-wrapper gradient-1">
                    <span class="feature-icon">🎯</span>
                  </div>
                  <div class="feature-text">
                    <h4>Personalized Itineraries</h4>
                    <p>Tailored to your preferences and travel style</p>
                  </div>
                </div>
                <div class="feature-item">
                  <div class="feature-icon-wrapper gradient-2">
                    <span class="feature-icon">💰</span>
                  </div>
                  <div class="feature-text">
                    <h4>Budget Optimization</h4>
                    <p>Get the best value for every dollar spent</p>
                  </div>
                </div>
                <div class="feature-item">
                  <div class="feature-icon-wrapper gradient-3">
                    <span class="feature-icon">📍</span>
                  </div>
                  <div class="feature-text">
                    <h4>Local Insights</h4>
                    <p>Discover hidden gems only locals know</p>
                  </div>
                </div>
                <div class="feature-item">
                  <div class="feature-icon-wrapper gradient-4">
                    <span class="feature-icon">🌤️</span>
                  </div>
                  <div class="feature-text">
                    <h4>Weather-Aware Planning</h4>
                    <p>Perfect timing for every activity</p>
                  </div>
                </div>
              </div>
            </div>
          </a-col>

          <a-col :xs="24" :lg="12">
            <a-card class="booking-preview-card" :bordered="false">
              <div class="preview-header">
                <span class="preview-badge">Trip Preview</span>
                <h3 class="preview-title">Tokyo Adventure</h3>
              </div>

              <div class="preview-timeline">
                <div class="timeline-item">
                  <div class="timeline-marker gradient-1"></div>
                  <div class="timeline-content">
                    <span class="timeline-day">Day 1</span>
                    <h5>Historic Districts</h5>
                    <p>Explore Asakusa & Tokyo Skytree</p>
                  </div>
                </div>
                <div class="timeline-item">
                  <div class="timeline-marker gradient-2"></div>
                  <div class="timeline-content">
                    <span class="timeline-day">Day 2</span>
                    <h5>Modern Tokyo</h5>
                    <p>Shibuya, Harajuku & Roppongi</p>
                  </div>
                </div>
                <div class="timeline-item">
                  <div class="timeline-marker gradient-3"></div>
                  <div class="timeline-content">
                    <span class="timeline-day">Day 3</span>
                    <h5>Culture & Nature</h5>
                    <p>Meiji Shrine & Shinjuku Gyoen</p>
                  </div>
                </div>
                <div class="timeline-item">
                  <div class="timeline-marker gradient-4"></div>
                  <div class="timeline-content">
                    <span class="timeline-day">Day 4</span>
                    <h5>Day Trip</h5>
                    <p>Mount Fuji & Hakone</p>
                  </div>
                </div>
              </div>

              <div class="preview-footer">
                <div class="price-estimate">
                  <span class="price-label">Estimated Budget</span>
                  <span class="price-value">$1,250 - $1,800</span>
                </div>
                <a-button type="primary" size="large" class="preview-btn">
                  Customize This Trip
                </a-button>
              </div>
            </a-card>
          </a-col>
        </a-row>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section class="testimonials-section">
      <div class="section-container">
        <div class="section-header centered">
          <span class="section-badge">Traveler Stories</span>
          <h2 class="section-title">
            What Our <span class="title-accent">Travelers Say</span>
          </h2>
          <p class="section-subtitle">
            Join thousands of happy travelers who discovered their dream trips
          </p>
        </div>

        <div class="testimonials-grid">
          <a-card class="testimonial-card" :bordered="false">
            <div class="testimonial-rating">⭐⭐⭐⭐⭐</div>
            <p class="testimonial-text">
              "The most incredible trip planning experience! The AI suggested places I never would have found on my own. Tokyo was absolutely magical!"
            </p>
            <div class="testimonial-author">
              <a-avatar class="author-avatar" style="background-color: #FF6B6B;">SM</a-avatar>
              <div class="author-info">
                <span class="author-name">Sarah Mitchell</span>
                <span class="author-trip">Tokyo, Japan</span>
              </div>
            </div>
          </a-card>

          <a-card class="testimonial-card featured" :bordered="false">
            <div class="featured-badge">Most Popular</div>
            <div class="testimonial-rating">⭐⭐⭐⭐⭐</div>
            <p class="testimonial-text">
              "Bali exceeded all expectations! The itinerary was perfectly balanced - adventure, relaxation, and cultural experiences all in one. Best vacation ever!"
            </p>
            <div class="testimonial-author">
              <a-avatar class="author-avatar" style="background-color: #4ECDC4;">JC</a-avatar>
              <div class="author-info">
                <span class="author-name">James Chen</span>
                <span class="author-trip">Bali, Indonesia</span>
              </div>
            </div>
          </a-card>

          <a-card class="testimonial-card" :bordered="false">
            <div class="testimonial-rating">⭐⭐⭐⭐⭐</div>
            <p class="testimonial-text">
              "As a solo traveler, safety and planning are crucial. This tool created the perfect Peru itinerary with amazing local guides. Machu Picchu was surreal!"
            </p>
            <div class="testimonial-author">
              <a-avatar class="author-avatar" style="background-color: #45B7D1;">ER</a-avatar>
              <div class="author-info">
                <span class="author-name">Emily Rodriguez</span>
                <span class="author-trip">Machu Picchu, Peru</span>
              </div>
            </div>
          </a-card>
        </div>

        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-number">50K+</span>
            <span class="stat-label">Happy Travelers</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">120+</span>
            <span class="stat-label">Countries</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">98%</span>
            <span class="stat-label">Satisfaction Rate</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">4.9</span>
            <span class="stat-label">Average Rating</span>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
      <div class="cta-background">
        <div class="cta-orb orb-1"></div>
        <div class="cta-orb orb-2"></div>
        <div class="cta-orb orb-3"></div>
      </div>
      <div class="section-container">
        <div class="cta-content">
          <span class="cta-badge">Start Your Journey</span>
          <h2 class="cta-title">
            Ready to Discover Your
            <span class="title-gradient">Perfect Adventure?</span>
          </h2>
          <p class="cta-subtitle">
            Join thousands of travelers who've unlocked their dream experiences. 
            Your next great adventure is just a click away.
          </p>
          <div class="cta-buttons">
            <a-button type="primary" size="large" class="cta-primary-btn" @click="scrollToPlanner">
              <span class="btn-icon">✨</span>
              Plan My Trip Now
            </a-button>
            <a-button size="large" class="cta-secondary-btn">
              <span class="btn-icon">📽️</span>
              Watch Demo
            </a-button>
          </div>
          <div class="cta-trust">
            <span class="trust-item">🔒 Secure Booking</span>
            <span class="trust-item">✓ Free Cancellation</span>
            <span class="trust-item">💬 24/7 Support</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="section-container">
        <div class="footer-content">
          <div class="footer-brand">
            <span class="brand-icon">✈️</span>
            <span class="brand-name">TravelAI</span>
            <p class="brand-tagline">Your AI-powered travel companion</p>
          </div>
          <div class="footer-links">
            <a href="#">About</a>
            <a href="#">Destinations</a>
            <a href="#">Blog</a>
            <a href="#">Support</a>
            <a href="#">Privacy</a>
          </div>
          <div class="footer-social">
            <span class="social-icon">🐦</span>
            <span class="social-icon">📘</span>
            <span class="social-icon">📷</span>
            <span class="social-icon">🎬</span>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© 2024 TravelAI. All rights reserved. Crafted with ❤️ for travelers worldwide.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { generateTripPlan } from '@/services/api'
import type { TripFormData } from '@/types'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

// Icon components as inline templates
const LocationIcon = () => h('span', { class: 'icon-svg' }, '📍')
const CalendarIcon = () => h('span', { class: 'icon-svg' }, '📅')
const ClockIcon = () => h('span', { class: 'icon-svg' }, '⏰')
const TransportIcon = () => h('span', { class: 'icon-svg' }, '🚇')
const HotelIcon = () => h('span', { class: 'icon-svg' }, '🏨')
const StarIcon = () => h('span', { class: 'icon-svg' }, '⭐')

import { h } from 'vue'

const router = useRouter()
const loading = ref(false)
const loadingProgress = ref(0)
const loadingStatus = ref('')

const formData = reactive<TripFormData & { start_date: Dayjs | null; end_date: Dayjs | null }>({
  city: '',
  start_date: null,
  end_date: null,
  travel_days: 1,
  transportation: '公共交通',
  accommodation: '经济型酒店',
  preferences: [],
  free_text_input: ''
})

// Disabled date helpers
const disabledStartDate = (current: Dayjs) => {
  return current && current < dayjs().startOf('day')
}

const disabledEndDate = (current: Dayjs) => {
  if (!formData.start_date || !current) return false
  return current < formData.start_date
}

// Watch for date changes to calculate travel days
watch([() => formData.start_date, () => formData.end_date], ([start, end]) => {
  if (start && end) {
    const days = end.diff(start, 'day') + 1
    if (days > 0 && days <= 30) {
      formData.travel_days = days
    } else if (days > 30) {
      message.warning('Travel duration cannot exceed 30 days')
      formData.end_date = null
    } else {
      message.warning('End date cannot be before start date')
      formData.end_date = null
    }
  }
})

// Select destination from showcase
const selectDestination = (city: string) => {
  formData.city = city
  message.info(`Selected ${city}! Fill in the rest of the form to plan your trip.`)
  scrollToPlanner()
}

// Scroll to trip planner
const scrollToPlanner = () => {
  const plannerCard = document.querySelector('.planner-card')
  if (plannerCard) {
    plannerCard.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

// Handle form submission
const handleSubmit = async () => {
  if (!formData.start_date || !formData.end_date) {
    message.error('Please select dates')
    return
  }

  loading.value = true
  loadingProgress.value = 0
  loadingStatus.value = 'Initializing...'

  const progressInterval = setInterval(() => {
    if (loadingProgress.value < 90) {
      loadingProgress.value += 10

      if (loadingProgress.value <= 30) {
        loadingStatus.value = '🔍 Searching attractions...'
      } else if (loadingProgress.value <= 50) {
        loadingStatus.value = '🌤️ Checking weather conditions...'
      } else if (loadingProgress.value <= 70) {
        loadingStatus.value = '🏨 Finding perfect hotels...'
      } else {
        loadingStatus.value = '📋 Creating your itinerary...'
      }
    }
  }, 500)

  try {
    const requestData: TripFormData = {
      city: formData.city,
      start_date: formData.start_date.format('YYYY-MM-DD'),
      end_date: formData.end_date.format('YYYY-MM-DD'),
      travel_days: formData.travel_days,
      transportation: formData.transportation,
      accommodation: formData.accommodation,
      preferences: formData.preferences,
      free_text_input: formData.free_text_input
    }

    const response = await generateTripPlan(requestData)

    clearInterval(progressInterval)
    loadingProgress.value = 100
    loadingStatus.value = '✅ Complete!'

    if (response.success && response.data) {
      sessionStorage.setItem('tripPlan', JSON.stringify(response.data))
      message.success('Trip plan generated successfully!')

      setTimeout(() => {
        router.push('/result')
      }, 500)
    } else {
      message.error(response.message || 'Generation failed')
    }
  } catch (error: any) {
    clearInterval(progressInterval)
    message.error(error.message || 'Failed to generate trip plan. Please try again.')
  } finally {
    setTimeout(() => {
      loading.value = false
      loadingProgress.value = 0
      loadingStatus.value = ''
    }, 1000)
  }
}
</script>

<style scoped>
/* Import fonts */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

/* Base Styles */
.landing-page {
  min-height: 100vh;
  font-family: 'Poppins', sans-serif;
  background: #0a0a1a;
  color: #ffffff;
  overflow-x: hidden;
}

/* Aurora Background */
.aurora-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 0;
  pointer-events: none;
}

.aurora {
  position: absolute;
  width: 200%;
  height: 200%;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
  animation: aurora-move 20s ease-in-out infinite;
}

.aurora-1 {
  background: linear-gradient(45deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4);
  top: -50%;
  left: -50%;
  animation-delay: 0s;
}

.aurora-2 {
  background: linear-gradient(45deg, #4ECDC4, #45B7D1, #FF6B6B, #FFEAA7);
  top: -30%;
  right: -50%;
  animation-delay: -5s;
}

.aurora-3 {
  background: linear-gradient(45deg, #45B7D1, #96CEB4, #FFEAA7, #4ECDC4);
  bottom: -50%;
  left: -20%;
  animation-delay: -10s;
}

.aurora-4 {
  background: linear-gradient(45deg, #96CEB4, #FFEAA7, #FF6B6B, #45B7D1);
  bottom: -30%;
  right: -30%;
  animation-delay: -15s;
}

@keyframes aurora-move {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg) scale(1);
  }
  25% {
    transform: translate(50px, 50px) rotate(90deg) scale(1.1);
  }
  50% {
    transform: translate(0, 100px) rotate(180deg) scale(0.9);
  }
  75% {
    transform: translate(-50px, 50px) rotate(270deg) scale(1.05);
  }
}

/* Floating Particles */
.particles {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  animation: float-particle 15s linear infinite;
}

.particle-1 { left: 10%; animation-delay: 0s; animation-duration: 12s; }
.particle-2 { left: 20%; animation-delay: 2s; animation-duration: 18s; }
.particle-3 { left: 35%; animation-delay: 4s; animation-duration: 14s; }
.particle-4 { left: 50%; animation-delay: 6s; animation-duration: 16s; }
.particle-5 { left: 65%; animation-delay: 8s; animation-duration: 20s; }
.particle-6 { left: 80%; animation-delay: 10s; animation-duration: 15s; }

@keyframes float-particle {
  0% {
    transform: translateY(100vh) scale(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) scale(1);
    opacity: 0;
  }
}

/* Hero Section */
.hero-section {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 120px 24px 80px;
  z-index: 2;
}

.hero-content {
  max-width: 1200px;
  width: 100%;
  text-align: center;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 32px;
  animation: fadeInDown 0.8s ease-out;
}

.badge-icon {
  font-size: 18px;
}

.hero-title {
  font-size: clamp(40px, 8vw, 80px);
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 24px;
  animation: fadeInUp 0.8s ease-out 0.2s both;
}

.title-gradient {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: clamp(16px, 2vw, 20px);
  color: rgba(255, 255, 255, 0.8);
  max-width: 700px;
  margin: 0 auto 48px;
  line-height: 1.6;
  animation: fadeInUp 0.8s ease-out 0.4s both;
}

/* Planner Card */
.planner-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.4);
  animation: fadeInUp 0.8s ease-out 0.6s both;
  max-width: 1100px;
  margin: 0 auto;
}

.planner-card :deep(.ant-card-body) {
  padding: 32px;
}

.trip-planner-form {
  max-width: 100%;
}

.form-row {
  margin-bottom: 16px;
}

/* Form Styles */
.form-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.input-icon {
  font-size: 16px;
}

.custom-input :deep(.ant-input),
.custom-input :deep(.ant-picker) {
  border-radius: 12px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
  font-size: 15px;
}

.custom-input :deep(.ant-input:hover),
.custom-input :deep(.ant-picker:hover) {
  border-color: #4ECDC4;
}

.custom-input :deep(.ant-input:focus),
.custom-input :deep(.ant-picker-focused) {
  border-color: #4ECDC4;
  box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.15);
}

.custom-select :deep(.ant-select-selector) {
  border-radius: 12px !important;
  border: 2px solid #e8e8e8 !important;
  transition: all 0.3s ease;
}

.custom-select:hover :deep(.ant-select-selector) {
  border-color: #4ECDC4 !important;
}

.custom-select :deep(.ant-select-focused .ant-select-selector) {
  border-color: #4ECDC4 !important;
  box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.15) !important;
}

.option-icon,
.tag-icon {
  margin-right: 6px;
}

/* Days Display */
.days-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border-radius: 12px;
  color: white;
  font-weight: 600;
}

.days-value {
  font-size: 28px;
  font-weight: 700;
}

.days-unit {
  font-size: 14px;
  opacity: 0.9;
}

/* Preference Tags */
.preference-tags {
  padding: 8px 0;
}

.custom-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preference-tag :deep(.ant-checkbox-wrapper) {
  margin: 0 !important;
  padding: 8px 14px;
  border: 2px solid #e8e8e8;
  border-radius: 20px;
  transition: all 0.3s ease;
  background: white;
  font-size: 13px;
}

.preference-tag :deep(.ant-checkbox-wrapper:hover) {
  border-color: #4ECDC4;
  background: rgba(78, 205, 196, 0.08);
}

.preference-tag :deep(.ant-checkbox-wrapper-checked) {
  border-color: #4ECDC4;
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.15), rgba(69, 183, 209, 0.15));
  color: #4ECDC4;
}

/* Textarea */
.custom-textarea :deep(.ant-input) {
  border-radius: 12px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
  font-size: 15px;
}

.custom-textarea :deep(.ant-input:hover) {
  border-color: #4ECDC4;
}

.custom-textarea :deep(.ant-input:focus) {
  border-color: #4ECDC4;
  box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.15);
}

/* Submit Button */
.submit-button {
  height: 56px;
  border-radius: 28px;
  font-size: 17px;
  font-weight: 600;
  background: linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%);
  border: none;
  box-shadow: 0 8px 30px rgba(255, 107, 107, 0.4);
  transition: all 0.3s ease;
  margin-top: 8px;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(255, 107, 107, 0.5);
}

.button-icon {
  margin-right: 8px;
}

/* Loading Container */
.loading-container {
  text-align: center;
  padding: 24px;
  background: linear-gradient(135deg, #f8f9fa, #ffffff);
  border-radius: 16px;
  border: 2px dashed #4ECDC4;
}

.loading-status {
  margin-top: 16px;
  color: #4ECDC4;
  font-size: 16px;
  font-weight: 500;
}

/* Scroll Indicator */
.scroll-indicator {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  animation: bounce 2s infinite;
}

.mouse {
  width: 26px;
  height: 42px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 13px;
  display: flex;
  justify-content: center;
  padding-top: 8px;
}

.wheel {
  width: 4px;
  height: 8px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 2px;
  animation: scroll 2s infinite;
}

@keyframes scroll {
  0%, 100% { transform: translateY(0); opacity: 1; }
  50% { transform: translateY(8px); opacity: 0.3; }
}

/* Section Common Styles */
.section-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.section-header {
  text-align: left;
  margin-bottom: 48px;
}

.section-header.centered {
  text-align: center;
}

.section-badge {
  display: inline-block;
  padding: 8px 20px;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.15), rgba(78, 205, 196, 0.15));
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  font-size: 13px;
  font-weight: 600;
  color: #4ECDC4;
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.section-title {
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 700;
  margin-bottom: 16px;
  line-height: 1.2;
}

.title-accent {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.7);
  max-width: 600px;
}

/* Destinations Section */
.destinations-section {
  position: relative;
  padding: 120px 0;
  z-index: 2;
}

.destinations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.destination-card {
  position: relative;
  height: 400px;
  border-radius: 24px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.4s ease;
}

.destination-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4);
}

.destination-card:hover .card-overlay {
  opacity: 0.3;
}

.destination-card:hover .card-content {
  transform: translateY(-10px);
}

.destination-card:hover .explore-btn {
  opacity: 1;
  transform: translateY(0);
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.6;
  transition: opacity 0.4s ease;
}

.tokyo .card-overlay {
  background: linear-gradient(135deg, #FF6B6B, #FFEAA7);
}

.santorini .card-overlay {
  background: linear-gradient(135deg, #74B9FF, #81ECEC);
}

.bali .card-overlay {
  background: linear-gradient(135deg, #00B894, #55EFC4);
}

.machu .card-overlay {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
}

.paris .card-overlay {
  background: linear-gradient(135deg, #FD79A8, #FDCB6E);
}

.maldives .card-overlay {
  background: linear-gradient(135deg, #0984E3, #74B9FF);
}

.card-content {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 28px;
  color: white;
  z-index: 2;
  transition: transform 0.4s ease;
}

.destination-region {
  display: inline-block;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.destination-name {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.destination-tagline {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 16px;
}

.destination-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  opacity: 0.9;
}

.stat-icon {
  font-size: 14px;
}

.explore-btn {
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.3s ease 0.1s;
  background: white !important;
  border: none;
  color: #333 !important;
  font-weight: 600;
  border-radius: 20px;
  padding: 0 24px;
}

.explore-btn:hover {
  background: rgba(255, 255, 255, 0.9) !important;
}

/* Booking Preview Section */
.booking-preview-section {
  position: relative;
  padding: 120px 0;
  z-index: 2;
}

.preview-content {
  padding-right: 48px;
}

.preview-features {
  margin-top: 40px;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 28px;
}

.feature-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gradient-1 {
  background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
}

.gradient-2 {
  background: linear-gradient(135deg, #4ECDC4, #7EDDD6);
}

.gradient-3 {
  background: linear-gradient(135deg, #45B7D1, #7DD3E1);
}

.gradient-4 {
  background: linear-gradient(135deg, #96CEB4, #B5DFC7);
}

.feature-icon {
  font-size: 26px;
}

.feature-text h4 {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.feature-text p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
}

/* Booking Preview Card */
.booking-preview-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px !important;
  overflow: hidden;
}

.booking-preview-card :deep(.ant-card-body) {
  padding: 32px;
}

.preview-header {
  margin-bottom: 28px;
}

.preview-badge {
  display: inline-block;
  padding: 6px 14px;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  margin-bottom: 12px;
}

.preview-title {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.preview-timeline {
  margin-bottom: 28px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.timeline-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.timeline-marker {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}

.timeline-content {
  flex: 1;
}

.timeline-day {
  font-size: 12px;
  font-weight: 600;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.timeline-content h5 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 4px 0;
}

.timeline-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.preview-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20px;
  border-top: 2px solid #f5f5f5;
}

.price-label {
  display: block;
  font-size: 13px;
  color: #888;
  margin-bottom: 4px;
}

.price-value {
  font-size: 24px;
  font-weight: 700;
  color: #FF6B6B;
}

.preview-btn {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border: none;
  border-radius: 24px;
  padding: 12px 28px;
  font-weight: 600;
}

/* Testimonials Section */
.testimonials-section {
  position: relative;
  padding: 120px 0;
  z-index: 2;
}

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 60px;
}

.testimonial-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 24px !important;
  padding: 8px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  transition: all 0.3s ease;
}

.testimonial-card:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.12);
}

.testimonial-card.featured {
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.15), rgba(78, 205, 196, 0.15));
  border: 2px solid rgba(78, 205, 196, 0.3) !important;
  position: relative;
}

.featured-badge {
  position: absolute;
  top: -12px;
  right: 24px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.testimonial-card :deep(.ant-card-body) {
  padding: 28px;
}

.testimonial-rating {
  font-size: 18px;
  margin-bottom: 20px;
}

.testimonial-text {
  font-size: 16px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 24px;
  font-style: italic;
}

.testimonial-author {
  display: flex;
  align-items: center;
  gap: 16px;
}

.author-avatar {
  width: 52px;
  height: 52px;
  font-size: 18px;
  font-weight: 600;
}

.author-info {
  display: flex;
  flex-direction: column;
}

.author-name {
  font-weight: 600;
  color: white;
  font-size: 16px;
}

.author-trip {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

/* Stats Row */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  padding: 48px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(78, 205, 196, 0.08));
  border-radius: 24px;
  backdrop-filter: blur(10px);
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 48px;
  font-weight: 800;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

/* CTA Section */
.cta-section {
  position: relative;
  padding: 160px 0;
  z-index: 2;
  overflow: hidden;
}

.cta-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.cta-orb {
  position: absolute;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.5;
  animation: float-orb 10s ease-in-out infinite;
}

.orb-1 {
  background: #FF6B6B;
  top: -100px;
  left: 10%;
  animation-delay: 0s;
}

.orb-2 {
  background: #4ECDC4;
  bottom: -100px;
  right: 10%;
  animation-delay: -5s;
}

.orb-3 {
  background: #45B7D1;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: -2.5s;
}

@keyframes float-orb {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(30px, -30px) scale(1.1); }
}

.cta-content {
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
}

.cta-badge {
  display: inline-block;
  padding: 10px 24px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  font-size: 13px;
  font-weight: 600;
  color: #4ECDC4;
  margin-bottom: 24px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.cta-title {
  font-size: clamp(36px, 6vw, 56px);
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 24px;
}

.cta-subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 48px;
  line-height: 1.7;
}

.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.cta-primary-btn {
  height: 60px;
  border-radius: 30px;
  padding: 0 40px;
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4) !important;
  border: none !important;
  box-shadow: 0 10px 40px rgba(255, 107, 107, 0.4);
  transition: all 0.3s ease;
}

.cta-primary-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 50px rgba(255, 107, 107, 0.5);
}

.cta-secondary-btn {
  height: 60px;
  border-radius: 30px;
  padding: 0 40px;
  font-size: 18px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1) !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.cta-secondary-btn:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  transform: translateY(-3px);
}

.cta-trust {
  display: flex;
  justify-content: center;
  gap: 32px;
  flex-wrap: wrap;
}

.trust-item {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

/* Footer */
.footer {
  position: relative;
  padding: 80px 0 40px;
  z-index: 2;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 40px;
  margin-bottom: 40px;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.brand-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.brand-name {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
}

.brand-tagline {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.footer-links {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: #4ECDC4;
}

.footer-social {
  display: flex;
  gap: 16px;
}

.social-icon {
  font-size: 20px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.social-icon:hover {
  transform: scale(1.2);
}

.footer-bottom {
  text-align: center;
  padding-top: 40px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-bottom p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
}

/* Animations */
@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

/* Responsive */
@media (max-width: 992px) {
  .booking-preview-section .ant-row {
    flex-direction: column-reverse;
  }
  
  .preview-content {
    padding-right: 0;
    margin-top: 48px;
  }
  
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 80px 16px 60px;
  }
  
  .planner-card :deep(.ant-card-body) {
    padding: 20px;
  }
  
  .destinations-grid {
    grid-template-columns: 1fr;
  }
  
  .cta-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .footer-content {
    flex-direction: column;
    text-align: center;
  }
  
  .footer-brand {
    align-items: center;
  }
  
  .footer-links {
    justify-content: center;
  }
}
</style>
