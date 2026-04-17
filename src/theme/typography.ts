/**
 * Typography — maps to Google Fonts loaded via expo-font in the root layout.
 * Font weights/styles match what the prototype uses.
 */

export const fontFamily = {
  serifItalic: 'Fraunces_400Regular_Italic',
  serifItalicMedium: 'Fraunces_500Medium_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

/** Matches useFonts() load map */
export const fontMap = {
  // These are imported by name at the layout level.
} as const;
