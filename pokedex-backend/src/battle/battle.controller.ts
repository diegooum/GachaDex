import { Controller, Post, Body } from '@nestjs/common';
import { BattleService } from './battle.service';

@Controller('battle')
export class BattleController {
  constructor(private readonly battleService: BattleService) {}

  @Post('simulate')
  simulate(@Body() body: { pokemon1Id: number; pokemon2Id: number }) {
    return this.battleService.simulateBattle(body.pokemon1Id, body.pokemon2Id);
  }
}