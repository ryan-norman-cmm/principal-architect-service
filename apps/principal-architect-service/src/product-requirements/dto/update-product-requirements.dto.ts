// Update DTO allows partial updates
export class UpdateProductRequirementsDto {
  // All fields are optional for updates - use index signature for flexibility
  [key: string]: unknown;
}
