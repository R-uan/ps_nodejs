"use client";

import { getConstants } from "@/constants";
import { makeLinkRedirect } from "@/helper/makeLinkRedirect";
import { truncateString } from "@/helper/truncateString";
import { IFile } from "@/models/IFile";
import { getAllFilesService } from "@/services/getAllFilesService";
import { uploadFiles } from "@/services/uploadFiles";
import {
  createFolderService,
  deleteFolderService,
  getFoldersService,
} from "@/services/folderService";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface IFolder {
  id: number;
  folderName: string;
  parentId?: number | null;
}

function getFileType(
  fileName: string,
): "image" | "document" | "audio" | "other" {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
    return "image";
  if (["pdf", "doc", "docx", "xls", "xlsx", "txt", "csv"].includes(ext))
    return "document";
  if (["mp3", "wav", "ogg", "flac", "aac", "m4a", "wma"].includes(ext))
    return "audio";
  return "other";
}

export default function Home() {
  const router = useRouter();
  const [files, setFiles] = useState<IFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<IFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [filterType, setFilterType] = useState<
    "all" | "image" | "document" | "audio" | "other"
  >("all");
  const [folders, setFolders] = useState<IFolder[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<IFolder[]>([]);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);

  const filteredFiles =
    filterType === "all"
      ? uploadedFiles
      : uploadedFiles.filter((f) => getFileType(f.fileName) === filterType);

  const loadContent = async (folderId: number | null) => {
    const [fetchedFiles, fetchedFolders] = await Promise.all([
      getAllFilesService(folderId),
      getFoldersService(folderId),
    ]);
    setUploadedFiles(fetchedFiles);
    setFolders(fetchedFolders);
  };

  const handleOpenFolder = async (folder: IFolder) => {
    setCurrentFolderId(folder.id);
    setBreadcrumb((prev) => [...prev, folder]);
    await loadContent(folder.id);
  };

  const handleBreadcrumbNav = async (index: number) => {
    const target = breadcrumb[index];
    setBreadcrumb((prev) => prev.slice(0, index + 1));
    setCurrentFolderId(target.id);
    await loadContent(target.id);
  };

  const handleNavigateRoot = async () => {
    setCurrentFolderId(null);
    setBreadcrumb([]);
    await loadContent(null);
  };

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setSizeError(null);
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const file = selectedFiles[0];

    if (file.size > 5 * 1024 * 1024) {
      setSizeError("Arquivo muito grande. O limite máximo é de 5MB.");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      setFiles([file] as unknown as IFile[]);
      const response = await uploadFiles(file, currentFolderId);
      setUploadedFiles((prev) => [...prev, response]);
      setFiles([]);
    } catch (error) {
      console.error("Upload failed:", error);
      router.push("/login");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    try {
      const folder = await createFolderService(newFolderName, currentFolderId);
      setFolders((prev) => [...prev, folder]);
      setNewFolderName("");
      setIsCreatingFolder(false);
    } catch (error) {
      console.error("Failed to create folder:", error);
    }
  };

  const handleDeleteFolder = async (id: number) => {
    try {
      await deleteFolderService(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
    } catch (error) {
      console.error("Failed to delete folder:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(getConstants().LOCAL_STORAGE_TOKEN);
    router.push("/login");
  };

  useEffect(() => {
    const token = localStorage.getItem(getConstants().LOCAL_STORAGE_TOKEN);
    if (!token) {
      router.push("/login");
      return;
    }

    loadContent(null).catch(() => router.push("/login"));
  }, [router]);

  return (
    <main className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-500 to-amber-600 w-full h-16 flex items-center justify-between px-6 shadow-md">
        <h1 className="font-bold text-2xl text-white">📁 Simple Storage</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1.5 rounded-md">
            <span className="text-white text-sm">🗂</span>
            <span className="text-white text-sm font-medium">
              {uploadedFiles.length}{" "}
              {uploadedFiles.length === 1 ? "arquivo" : "arquivos"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {/* Title + Filter */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">
              Meus Arquivos
            </h2>
            <select
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value as typeof filterType)
              }
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="all">Todos</option>
              <option value="image">Imagens</option>
              <option value="document">Documentos</option>
              <option value="audio">Áudio</option>
              <option value="other">Outros</option>
            </select>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <span
              className="cursor-pointer hover:text-amber-500"
              onClick={handleNavigateRoot}
            >
              Início
            </span>
            {breadcrumb.map((folder, i) => (
              <span key={folder.id} className="flex items-center gap-2">
                <span>/</span>
                <span
                  className="cursor-pointer hover:text-amber-500"
                  onClick={() => handleBreadcrumbNav(i)}
                >
                  {folder.folderName}
                </span>
              </span>
            ))}
          </div>

          {/* New folder */}
          {isCreatingFolder ? (
            <div className="flex items-center gap-2 mb-6">
              <input
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
                placeholder="Nome da pasta"
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                onClick={handleCreateFolder}
                className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-md text-sm"
              >
                Criar
              </button>
              <button
                onClick={() => {
                  setIsCreatingFolder(false);
                  setNewFolderName("");
                }}
                className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsCreatingFolder(true)}
              className="mb-6 text-sm text-amber-600 hover:text-amber-700 font-medium"
            >
              + Nova pasta
            </button>
          )}

          {/* Size error */}
          {sizeError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-300 text-red-600 text-sm rounded-md">
              ⚠️ {sizeError}
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
            {/* Folders */}
            {folders.map((folder) => (
              <div
                key={folder.id}
                onClick={() => handleOpenFolder(folder)}
                className="bg-white border-2 border-amber-200 hover:border-amber-400 rounded-lg p-4 flex flex-col items-center justify-center h-40 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group relative"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFolder(folder.id);
                  }}
                  className="absolute top-2 right-2 text-gray-300 hover:text-red-400 text-xs"
                >
                  ✕
                </button>
                <div className="text-amber-500 text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                  📁
                </div>
                <p className="text-sm text-center text-gray-700 font-medium">
                  {truncateString(folder.folderName, 20)}
                </p>
              </div>
            ))}

            {/* Uploading */}
            {files.map((file) => (
              <div
                key={file.fileName}
                className="bg-white border-2 border-blue-300 rounded-lg p-4 flex flex-col items-center justify-center h-40 shadow-sm animate-pulse"
              >
                <div className="text-blue-500 text-3xl mb-2">⏳</div>
                <p className="text-sm text-center text-gray-600 mb-2">
                  {truncateString(file.fileName, 20)}
                </p>
                <p className="text-xs text-blue-500">Carregando...</p>
              </div>
            ))}

            {/* Uploaded files */}
            {filteredFiles.map((file) => (
              <div
                key={file.fileName}
                onClick={() =>
                  window.open(makeLinkRedirect(file.fileName), "_blank")
                }
                className="bg-white border-2 border-green-300 hover:border-green-400 rounded-lg p-4 flex flex-col items-center justify-center h-40 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
              >
                <div className="text-green-500 text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                  📄
                </div>
                <p className="text-sm text-center text-gray-700 font-medium">
                  {truncateString(
                    file.fileName?.split("_")[2] || file.fileName,
                    20,
                  )}
                </p>
                <p className="text-xs text-green-600 mt-1">Clique para abrir</p>
              </div>
            ))}

            {/* Upload area */}
            <div className="bg-white border-2 border-dashed border-amber-400 hover:border-amber-500 rounded-lg p-4 flex flex-col items-center justify-center h-40 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:bg-amber-50 group">
              <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center">
                {isUploading ? (
                  <>
                    <div className="text-amber-500 text-3xl mb-2 animate-spin">
                      ⚙️
                    </div>
                    <p className="text-sm text-center text-amber-600 font-medium">
                      Enviando arquivo...
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-amber-500 text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                      📤
                    </div>
                    <p className="text-sm text-center text-gray-600 font-medium mb-1">
                      Adicionar arquivo
                    </p>
                    <p className="text-xs text-center text-gray-500">
                      Clique para selecionar
                    </p>
                  </>
                )}
                <input
                  type="file"
                  name="file"
                  className="hidden"
                  onChange={handleChange}
                  disabled={isUploading}
                />
              </label>
            </div>
          </div>

          {/* Empty state */}
          {folders.length === 0 && uploadedFiles.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl text-gray-300 mb-4">📁</div>
              <p className="text-xl text-gray-500 mb-2">
                Nenhum arquivo encontrado
              </p>
              <p className="text-gray-400">
                Comece fazendo upload do seu primeiro arquivo!
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
