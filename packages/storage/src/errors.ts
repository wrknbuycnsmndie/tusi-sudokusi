export class StorageError extends Error {
  constructor(message: string, public readonly causeError?: unknown) {
    super(message);
    this.name = "StorageError";
  }
}
