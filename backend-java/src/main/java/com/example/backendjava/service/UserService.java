package com.example.backendjava.service;

import com.example.backendjava.dto.ChangePasswordRequest;
import com.example.backendjava.dto.UpdateProfileRequest;
import com.example.backendjava.dto.UserDTO;

public interface UserService {
    UserDTO updateProfile(Long userId, UpdateProfileRequest request);
    void changePassword(Long userId, ChangePasswordRequest request);
    UserDTO getUserById(Long userId);
}
