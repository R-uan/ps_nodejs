import { FileRepository } from "../../../repositories/fileRepository";
import { File } from "../../../entities";

export class RetriveFileUseCase {
  constructor(private readonly fileRepository: FileRepository) {}

  public async execute(
    userId: number,
    folderId: number | null = null,
  ): Promise<File[]> {
    try {
      return this.fileRepository.findByFolder(userId, folderId);
    } catch (error) {
      return [];
    }
  }
}
