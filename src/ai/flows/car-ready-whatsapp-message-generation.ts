'use server';
/**
 * @fileOverview A Genkit flow for generating personalized WhatsApp messages when a car is ready for delivery.
 *
 * - generateCarReadyWhatsAppMessage - A function that generates a WhatsApp message.
 * - CarReadyWhatsAppMessageInput - The input type for the generateCarReadyWhatsAppMessage function.
 * - CarReadyWhatsAppMessageOutput - The return type for the generateCarReadyWhatsAppMessage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CarReadyWhatsAppMessageInputSchema = z.object({
  customerName: z.string().describe('The name of the customer.'),
  vehicleModel: z.string().describe('The model of the vehicle.'),
});
export type CarReadyWhatsAppMessageInput = z.infer<typeof CarReadyWhatsAppMessageInputSchema>;

const CarReadyWhatsAppMessageOutputSchema = z.object({
  whatsappMessage: z.string().describe('The generated WhatsApp message for the customer.'),
});
export type CarReadyWhatsAppMessageOutput = z.infer<typeof CarReadyWhatsAppMessageOutputSchema>;

export async function generateCarReadyWhatsAppMessage(
  input: CarReadyWhatsAppMessageInput
): Promise<CarReadyWhatsAppMessageOutput> {
  return carReadyWhatsAppMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'carReadyWhatsAppMessagePrompt',
  input: { schema: CarReadyWhatsAppMessageInputSchema },
  output: { schema: CarReadyWhatsAppMessageOutputSchema },
  prompt: `Generate a personalized WhatsApp message for a customer whose car is ready for pickup.
The message should be in Portuguese and follow this pattern:
"Olá [Customer Name], seu veículo [Vehicle Model] já está pronto e brilhando! Pode vir buscar."

Customer Name: {{{customerName}}}
Vehicle Model: {{{vehicleModel}}}

whatsappMessage:`,
});

const carReadyWhatsAppMessageFlow = ai.defineFlow(
  {
    name: 'carReadyWhatsAppMessageFlow',
    inputSchema: CarReadyWhatsAppMessageInputSchema,
    outputSchema: CarReadyWhatsAppMessageOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
