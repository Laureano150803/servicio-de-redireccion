import { IUrlRepository, IClickRepository } from '../../domain/models/UrlModel';

export class RedirectUrlUseCase {
    constructor(
        private readonly urlRepository: IUrlRepository,
        private readonly clickRepository: IClickRepository
    ) {}

    // NUEVO: Añadimos isValidation con valor por defecto false
    async execute(id: string, isValidation: boolean = false): Promise<string | null> {
        const urlData = await this.urlRepository.findById(id);
        
        if (!urlData) {
            return null;
        }

        // NUEVO: Solo guardamos el clic si NO es una validación
        if (!isValidation) {
            try {
                await this.clickRepository.saveClick(id);
            } catch (error) {
                console.error("Error guardando estadística:", error);
            }
        }

        return urlData.longUrl;
    }
}