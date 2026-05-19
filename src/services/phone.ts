import { Browser } from "@capacitor/browser"
import { Capacitor } from "@capacitor/core"

/**
 * Service pour gérer les appels téléphoniques
 */
export class PhoneService {
  /**
   * Ouvre l'application de téléphonie avec le numéro spécifié
   * @param number - Le numéro de téléphone à appeler
   */
  static async callNumber(number: string): Promise<void> {
    try {
      // Nettoyer le numéro (supprimer espaces, tirets, etc.)
      const cleanNumber = number.replace(/[\s\-()]/g, "")

      if (Capacitor.isNativePlatform()) {
        // Sur mobile natif, utiliser Browser.open avec le schéma tel:
        await Browser.open({ url: `tel:${cleanNumber}` })
      } else {
        // Sur web, utiliser window.location
        globalThis.location.href = `tel:${cleanNumber}`
      }
    } catch (error) {
      console.error(
        "Erreur lors de l'ouverture de l'application téléphonique:",
        error
      )
      throw new Error("Impossible d'ouvrir l'application téléphonique")
    }
  }

  /**
   * Vérifie si un numéro de téléphone est valide
   * @param number - Le numéro à validerP
   * @returns true si le numéro est valide
   */
  static isValidPhoneNumber(number: string): boolean {
    // Expression régulière pour valider les numéros français
    const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/
    return phoneRegex.test(number)
  }

  /**
   * Formate un numéro de téléphone pour l'affichage
   * @param number - Le numéro à formater
   * @returns Le numéro formaté
   */
  static formatPhoneNumber(number: string): string {
    const cleanNumber = number.replace(/[\s\-()]/g, "")

    // Format français : 01 23 45 67 89
    if (cleanNumber.length === 10 && cleanNumber.startsWith("0")) {
      return cleanNumber.replace(
        /(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/,
        "$1 $2 $3 $4 $5"
      )
    }

    // Format international : +33 1 23 45 67 89
    if (cleanNumber.length === 12 && cleanNumber.startsWith("33")) {
      return cleanNumber.replace(
        /(\d{2})(\d{1})(\d{2})(\d{2})(\d{2})(\d{2})/,
        "+$1 $2 $3 $4 $5 $6"
      )
    }

    return number // Retourner tel quel si le format n'est pas reconnu
  }
}
