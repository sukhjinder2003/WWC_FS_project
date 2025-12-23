package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.example.demo.model.Event;
import com.example.demo.repository.EventRepository;

@Service
public class EventService {

    @Autowired
    private EventRepository repository;

    // CREATE
    public Event createEvent(Event event) {
        return repository.save(event);
    }

    // READ ALL - Simple list (no pagination)
    public List<Event> getAllEvents() {
        return repository.findAll();
    }

    // READ ALL - With Pagination + Sorting (MAIN RECOMMENDED METHOD)
    public Page<Event> getAllEvents(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return repository.findAll(pageable);
    }

    // READ by ID
    public Optional<Event> getEventById(Long id) {
        return repository.findById(id);
    }

    // UPDATE
    public Event updateEvent(Long id, Event eventDetails) {
        Event existingEvent = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));

        existingEvent.setName(eventDetails.getName());
        existingEvent.setDescription(eventDetails.getDescription());
        existingEvent.setDate(eventDetails.getDate());
        // Add more setters if you have extra fields

        return repository.save(existingEvent);
    }

    // DELETE - FIXED (was throwing exception)
    public void deleteEvent(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Event not found with id: " + id);
        }
        repository.deleteById(id);
    }
}