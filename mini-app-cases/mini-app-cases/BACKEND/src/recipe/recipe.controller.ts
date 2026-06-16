import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/shared/decorator/user.decorator';
import { RecipeService } from './recipe.service';
import { UseRecipeDto } from './dto/use-recipe.dto';

@Controller('recipe')
@ApiTags('Recipe')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard('jwt'))
export class RecipeController {
  constructor(private recipeService: RecipeService) {}

  @Get('my')
  @ApiOperation({ summary: 'List my recipes' })
  @ApiResponse({ status: 200 })
  async myRecipes(@User('id') userId: string) {
    return this.recipeService.listMyRecipes(userId);
  }

  @Post('use')
  @ApiOperation({ summary: 'Use a recipe to get L10 NT card' })
  @ApiBody({ type: UseRecipeDto })
  @ApiResponse({ status: 201 })
  async useRecipe(@User('id') userId: string, @Body() dto: UseRecipeDto) {
    return this.recipeService.useRecipe({
      userId,
      recipeId: dto.recipeId,
      contributions: dto.contributions,
    });
  }
}

