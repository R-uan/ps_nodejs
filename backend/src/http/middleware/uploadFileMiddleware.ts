import md5 from "md5";
import multer, { FileFilterCallback } from "multer";
import { Request, Response, NextFunction } from "express";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

class UploadFileMiddleware {
  public execute() {
    const upload = multer({
      storage: this.createStorage(),
      limits: { fileSize: MAX_SIZE_BYTES },
    });

    // Retorna um middleware que já captura o erro do multer
    return (req: Request, res: Response, next: NextFunction) => {
      upload.single("file")(req, res, (err) => {
        if (
          err instanceof multer.MulterError &&
          err.code === "LIMIT_FILE_SIZE"
        ) {
          return res.status(413).json({
            error: "Arquivo muito grande. O limite máximo é de 5MB.",
          });
        }
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        next();
      });
    };
  }

  private createStorage() {
    return multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, "./uploads"),
      filename: (req, file, cb) => {
        const timestamp = Date.now();
        const userHash = md5(`${req.user}`);
        const fileName = `${timestamp}_${userHash}_${file.originalname}`;
        req.headers.fileName = fileName;
        cb(null, fileName);
      },
    });
  }
}

export const uploadFileMiddleware = new UploadFileMiddleware();
