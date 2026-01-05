import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly userService: UserService,
    ) { }

    @Post('login')
    @ApiOperation({ summary: 'Iniciar sesión de usuario' })
    @ApiResponse({ status: 200, description: 'Inicio de sesión exitoso (devuelve token JWT)' })
    @ApiResponse({ status: 401, description: 'Credenciales inválidas' })
    @ApiBody({ type: LoginDto })
    async login(@Body() loginDto: LoginDto) {
        const user = await this.authService.validateUser(loginDto);
        return this.authService.login(user);
    }

    @Post('register')
    @ApiOperation({ summary: 'Registrar un nuevo usuario' })
    @ApiResponse({ status: 201, description: 'Usuario registrado correctamente' })
    @ApiResponse({ status: 400, description: 'Datos inválidos o usuario existente' })
    @ApiBody({ type: RegisterDto }) //  Muestra la estructura esperada del body
    async register(@Body() registerDto: RegisterDto) {
        const user = await this.userService.create(registerDto);
        return { message: 'Usuario registrado correctamente', user };
    }

    @UseGuards(JwtRefreshGuard)
    @Post('refresh')
    refresh(@Req() req) {  // el req viene de paylaod de jwtrefreshguard y viene como req.user
        return this.authService.refresh(req.user);
    }
}
