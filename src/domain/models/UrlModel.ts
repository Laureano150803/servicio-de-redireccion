export interface UrlModel {
    id: string;
    longUrl: string;
    createdAt: string;
}

export interface IUrlRepository {
    findById(id: string): Promise<UrlModel | null>;
}

export interface IClickRepository {
    saveClick(urlId: string): Promise<void>;
}