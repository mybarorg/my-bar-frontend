import { describe, it, expect } from "vitest"
import { loginSchema, registerSchema } from "../auth"

describe("Auth Schemas", () => {
  describe("loginSchema", () => {
    it("should validate a valid login", () => {
      const validData = {
        email: "test@example.com",
        password: "password123",
      }

      const result = loginSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it("should reject empty email", () => {
      const invalidData = {
        email: "",
        password: "password123",
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("L'email est requis")
      }
    })

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid-email",
        password: "password123",
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("L'email n'est pas valide")
      }
    })

    it("should reject empty password", () => {
      const invalidData = {
        email: "test@example.com",
        password: "",
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le mot de passe est requis"
        )
      }
    })

    it("should reject password shorter than 6 characters", () => {
      const invalidData = {
        email: "test@example.com",
        password: "12345",
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le mot de passe doit contenir au moins 6 caractères"
        )
      }
    })
  })

  describe("registerSchema", () => {
    it("should validate a valid registration", () => {
      const validData = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
        bio: "This is my bio",
      }

      const result = registerSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it("should validate registration without bio (optional)", () => {
      const validData = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      }

      const result = registerSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it("should reject empty username", () => {
      const invalidData = {
        username: "",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le nom d'utilisateur est requis"
        )
      }
    })

    it("should reject username shorter than 3 characters", () => {
      const invalidData = {
        username: "ab",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le nom d'utilisateur doit contenir au moins 3 caractères"
        )
      }
    })

    it("should reject username longer than 20 characters", () => {
      const invalidData = {
        username: "thisusernameiswaytoolong",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le nom d'utilisateur ne peut pas dépasser 20 caractères"
        )
      }
    })

    it("should reject invalid email", () => {
      const invalidData = {
        username: "testuser",
        email: "invalid-email",
        password: "password123",
        confirmPassword: "password123",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("L'email n'est pas valide")
      }
    })

    it("should reject password shorter than 6 characters", () => {
      const invalidData = {
        username: "testuser",
        email: "test@example.com",
        password: "12345",
        confirmPassword: "12345",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Le mot de passe doit contenir au moins 6 caractères"
        )
      }
    })

    it("should reject when passwords do not match", () => {
      const invalidData = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "different123",
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Les mots de passe ne correspondent pas"
        )
      }
    })

    it("should reject bio longer than 500 characters", () => {
      const longBio = "a".repeat(501)
      const invalidData = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
        bio: longBio,
      }

      const result = registerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "La bio ne peut pas dépasser 500 caractères"
        )
      }
    })
  })
})
