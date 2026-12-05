import { IsNotEmpty, IsString } from "class-validator"

export class ExchangeExtensionHandoffDto {
    @IsNotEmpty()
    @IsString()
    rawCode: string 
}