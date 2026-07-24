package com.maurya.opendrive.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class EmailNormalizerTest {

    @Test
    void normalize_trimsAndLowercases() {
        assertEquals("user@example.com", EmailNormalizer.normalize("  User@Example.com "));
    }

    @Test
    void normalize_nullSafe() {
        assertNull(EmailNormalizer.normalize(null));
    }
}
