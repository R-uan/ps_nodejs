import { Repository } from "typeorm";
import { AppDataSource } from "../database/appDataSource";
import { Folder } from "../entities";

export class FolderRepository {
  private folderRepository: Repository<Folder>;

  constructor() {
    this.folderRepository = AppDataSource.getRepository(Folder);
  }

  public async save(folder: Partial<Folder>): Promise<Folder> {
    return this.folderRepository.save(folder);
  }

  public async findById(id: number): Promise<Folder | null> {
    return this.folderRepository.findOneBy({ id });
  }

  public async findByUserId(userId: number): Promise<Folder[]> {
    return this.folderRepository.findBy({ userId });
  }

  public async findRootFolders(userId: number): Promise<Folder[]> {
    return this.folderRepository
      .createQueryBuilder("folder")
      .where("folder.userId = :userId", { userId })
      .andWhere("folder.parentId IS NULL")
      .getMany();
  }

  public async findByParentId(parentId: number): Promise<Folder[]> {
    return this.folderRepository.findBy({ parentId });
  }

  public async delete(id: number): Promise<void> {
    await this.folderRepository.delete({ id });
  }
}
