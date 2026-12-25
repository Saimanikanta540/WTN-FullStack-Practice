package com.wtn.student_managment.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Schema(name = "Address", description = "Postal address associated one-to-one with a student")
@Entity
@Table(name = "addresses")
public class Address {

    @Schema(description = "Auto-generated address ID", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long addressId;

    @Schema(description = "Street address line", example = "12 MG Road")
    private String street;

    @Schema(description = "City name", example = "Bengaluru")
    private String city;

    @Schema(description = "State name", example = "Karnataka")
    private String state;

    @Schema(description = "Postal PIN code", example = "560001")
    private String pincode;

    public Address() {
    }

    public Address(Long addressId, String street, String city, String state, String pincode) {
        this.addressId = addressId;
        this.street = street;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }

    public String getStreet() {
        return street;
    }

    public void setStreet(String street) {
        this.street = street;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }
}
