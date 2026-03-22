import { Repository } from "typeorm";
import { AppDataSource } from "../database/appDataSource";
import { File } from "../entities";
import { UploadFileRequestDto } from "../use-cases/file/uploadFile/uploadFileRequest.dto";

export class FileRepository {
  private fileRepository: Repository<File>;

  constructor() {
    this.fileRepository = AppDataSource.getRepository(File);
  }

  public async save(file: UploadFileRequestDto): Promise<File> {
    return this.fileRepository.save(file);
  }

  public async findByUserId(userId: number): Promise<File[]> {
    return this.fileRepository.findBy({ userId });
  }

  public async findByFolder(
    userId: number,
    folderId: number | null,
  ): Promise<File[]> {
    if (folderId === null) {
      return this.fileRepository
        .createQueryBuilder("file")
        .where("file.userId = :userId", { userId })
        .andWhere("file.folderId IS NULL")
        .getMany();
    }
    return this.fileRepository.findBy({ userId, folderId });
  }

  public async moveToFolder(
    fileId: number,
    folderId: number | null,
  ): Promise<void> {
    await this.fileRepository.update(
      { id: fileId },
      { folderId: folderId ?? undefined },
    );
  }
}
