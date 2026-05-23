import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDbUrlRepository } from '../adapters/DynamoDbUrlRepository';
import { DynamoDbClickRepository } from '../adapters/DynamoDbClickRepository';
import { RedirectUrlUseCase } from '../../application/useCases/RedirectUrlUseCase';

const urlRepository = new DynamoDbUrlRepository();
const clickRepository = new DynamoDbClickRepository();
const useCase = new RedirectUrlUseCase(urlRepository, clickRepository);

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const codigo = event.pathParameters?.codigo;
        
        // NUEVO: Detectamos si la URL trae ?validate=true
        const isValidation = event.queryStringParameters?.validate === 'true';

        if (!codigo) {
            return { statusCode: 400, body: JSON.stringify({ error: "Código no proporcionado en la URL" }) };
        }

        // Pasamos la bandera al caso de uso
        const longUrl = await useCase.execute(codigo, isValidation);

        if (!longUrl) {
            return {
                statusCode: 404,
                headers: { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*' // CORS importante
                },
                body: JSON.stringify({ error: "Página no encontrada" })
            };
        }

        // NUEVO: Si es solo validación, devolvemos 200 OK y evitamos el 302
        if (isValidation) {
            return {
                statusCode: 200,
                headers: { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                body: JSON.stringify({ message: "La URL es válida y existe" })
            };
        }

        // REDIRECCIÓN REAL HTTP 302
        return {
            statusCode: 302,
            headers: {
                Location: longUrl
            },
            body: ""
        };

    } catch (error) {
        console.error("Error procesando la redirección:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error interno del servidor" })
        };
    }
};