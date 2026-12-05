import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { UsersService } from '../users/users.service.js';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {

    private readonly googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private prisma: PrismaService
    ) {}
    async loginWithGoogle(idToken: string){
        try {
            const ticket = await this.googleClient.verifyIdToken({
                idToken: idToken,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            const payload = ticket.getPayload();
            if(!payload || !payload.email){
                throw new UnauthorizedException("Authorization error")
            }
            const user = await this.usersService.upsertGoogleUser({
                googleId: payload.sub,
                email: payload.email,
                name: payload.name,
                avatarUrl: payload.picture,
            })
            const accessToken = await this.jwtService.signAsync({ sub: user.id, email: user.email })
            return { accessToken, user }
        } catch(err){
            throw new UnauthorizedException("Authorization error")
        }
    }
    async createExtensionHandoff(userId: number){
        const rawCode = randomBytes(32).toString('base64url')
        const code = createHash('sha256').update(rawCode).digest('hex')
        await this.prisma.extensionHandoff.create({
            data: {
                codeHash: code,
                userId: userId,
                expiresAt: new Date(Date.now() + 60_000)
            }
        })
        return rawCode
    }

    async exchangeExtensionHandoff(rawCode: string){
        const code = createHash('sha256').update(rawCode).digest('hex')
        const match = await this.prisma.extensionHandoff.findUnique({
            where: {
                codeHash: code
            },
            select: {
                id: true,
                userId: true,
                expiresAt: true,
                consumedAt: true
            }
        })

        const now = new Date();

        if (
            match === null ||
            match.expiresAt.getTime() <= now.getTime() ||
            match.consumedAt !== null
        ) {
            throw new UnauthorizedException('Invalid or expired handoff code');
        }

        const consumeResult = await this.prisma.extensionHandoff.updateMany({
            where: {
                id: match.id,
                consumedAt: null,
                expiresAt: { gt: now },
            },
            data: { consumedAt: now },
        });

        if (consumeResult.count !== 1) {
            throw new UnauthorizedException('Invalid or expired handoff code');
        }

        const user = await this.prisma.user.findUnique({
            where: {
                id: match.userId
            }
        })

        if(user === null){
            throw new UnauthorizedException('Invalid or expired handoff code');
        }

        const accessToken = await this.jwtService.signAsync({ sub: user.id, email: user.email })
        return { accessToken, user }
    }
}
