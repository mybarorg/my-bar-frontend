import { z } from "zod"

const PASSWORD_REGEX = /^[\d!#$%&*@A-Z^a-z]*$/
const PASSWORD_REGEX_MESSAGE =
  "Caractères autorisés : lettres, chiffres, ! # $ % & * @ ^"

// Schéma pour la connexion
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("L'email n'est pas valide"),
  password: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(6, "Le mot de passe doit contenir au moins 6 caractères")
    .regex(PASSWORD_REGEX, PASSWORD_REGEX_MESSAGE),
})

// Schéma pour l'inscription
export const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, "Le nom d'utilisateur est requis")
      .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères")
      .max(20, "Le nom d'utilisateur ne peut pas dépasser 20 caractères"),
    email: z
      .string()
      .min(1, "L'email est requis")
      .email("L'email n'est pas valide"),
    password: z
      .string()
      .min(1, "Le mot de passe est requis")
      .min(6, "Le mot de passe doit contenir au moins 6 caractères")
      .regex(PASSWORD_REGEX, PASSWORD_REGEX_MESSAGE),
    confirmPassword: z
      .string()
      .min(1, "La confirmation du mot de passe est requise"),
    bio: z
      .string()
      .max(500, "La bio ne peut pas dépasser 500 caractères")
      .optional(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  })

// Types TypeScript dérivés des schémas
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
