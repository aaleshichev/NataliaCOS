export class BookingConfigurationError extends Error {
  constructor(message = "Booking provider is not configured.") {
    super(message);
    this.name = "BookingConfigurationError";
  }
}

export class SlotUnavailableError extends Error {
  constructor(message = "The selected slot is no longer available.") {
    super(message);
    this.name = "SlotUnavailableError";
  }
}

export class BookingValidationError extends Error {
  constructor(message = "The booking request is invalid.") {
    super(message);
    this.name = "BookingValidationError";
  }
}
