import { Request, Response } from "express";
import { UploadFileUseCase } from "../use-cases/file/uploadFile/uploadFileUseCase";
import { FileRepository } from "../repositories/fileRepository";
import { RetriveFileUseCase } from "../use-cases/file/retrive/retriveFilesUseCase";

class FileController {
  constructor(
    private readonly uploadFileUseCase: UploadFileUseCase,
    private readonly retriveFileUseCase: RetriveFileUseCase,
    private readonly fileRepository: FileRepository,
  ) {}

  public async upload(req: Request, res: Response) {
    try {
      const response = await this.uploadFileUseCase.execute({
        fileName: req.headers.fileName as string,
        userId: Number(req.headers.user),
        folderId: req.body.folderId ? Number(req.body.folderId) : null,
      });
      res.status(200).send({ file: response });
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }

  public async list(req: Request, res: Response) {
    try {
      const userId = Number(req.headers.user);
      const folderId =
        req.query.folderId !== undefined ? Number(req.query.folderId) : null;

      const files = await this.retriveFileUseCase.execute(userId, folderId);
      res.status(200).send({ files });
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }

  public async move(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { folderId } = req.body;

      await this.fileRepository.moveToFolder(Number(id), folderId ?? null);
      res.status(200).send();
    } catch (error) {
      res.status(500).send({ message: error.message });
    }
  }
}

export const fileController = new FileController(
  new UploadFileUseCase(new FileRepository()),
  new RetriveFileUseCase(new FileRepository()),
  new FileRepository(),
);
