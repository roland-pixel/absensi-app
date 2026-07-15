import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK) // Mengubah response default POST dari 21 Created menjadi 200 OK
  async login(@Body() loginDto: LoginDto) {
    // Memanggil logika bisnis login di layer service
    return this.authService.login(loginDto);
  }
}
