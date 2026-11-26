export interface Asset {
    id: number;
    name: string;
    file: Blob;
    diskFilename?: string;
    path?: string;
}
