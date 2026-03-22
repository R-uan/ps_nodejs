import { Request, Response } from "express";
import { FolderRepository } from "../repositories/folderRepository";

class FolderController {
  constructor(public readonly folderRepository: FolderRepository) {}

  public async create(req: Request, res: Response) {
    try {
      const { folderName, parentId } = req.body;
      const userId = Number(req.headers.user);

      const folder = await this.folderRepository.save({
        folderName,
        userId,
        parentId: parentId ?? null,
      });

      res.status(201).send(folder);
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }

  public async list(req: Request, res: Response) {
    try {
      const userId = Number(req.headers.user);
      const { parentId } = req.query;

      const folders = parentId
        ? await this.folderRepository.findByParentId(Number(parentId))
        : await this.folderRepository.findRootFolders(userId); // must be this, not findByUserId

      res.status(200).send({ folders });
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }

  public async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.folderRepository.delete(Number(id));
      res.status(204).send();
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }
}

export const folderController = new FolderController(new FolderRepository());
