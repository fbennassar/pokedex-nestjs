import { BadRequestException, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PokeResponse } from './interfaces/poke-response.interface';
import { PokemonService } from 'src/pokemon/pokemon.service'
import { AxiosAdapter } from 'src/common/adapter/axios.adapter';

@Injectable()
export class SeedService {

  // private readonly axios: AxiosInstance = axios;
  
  constructor(
    @Inject(PokemonService)
    private readonly pokemonService: PokemonService,

    private readonly http: AxiosAdapter,
    ) {}

  async executeSeed() {

    await this.pokemonService.removeAll();
    const data = await this.http.get<PokeResponse>('https://pokeapi.co/api/v2/pokemon?limit=650');
    
    const pokemonToInsert: { name: string, no: number }[] = [];

    try {
      for (const { name, url } of data.results) {
        const segments = url.split('/');
        const no = +segments[segments.length - 2];
        // console.log({ name, no });
        // const pokemon: CreatePokemonDto = { name, no};
        // await this.pokemonService.create(pokemon);
        pokemonToInsert.push({ name, no})
      }
    } catch (error) {
      // console.error(error);
      this.handleException(error);
    }

    this.pokemonService.insertBatch(pokemonToInsert);
    return `Seed executed`;
  }

    private handleException( error: any ) {
      console.log(error);
        if(error.code === 11000) {
          throw new BadRequestException(`Pokemon with id or name ${JSON.stringify(error.keyValue)} exist in DB`)
        }
        console.log(error);
        throw new InternalServerErrorException(`Can't create Pokemon - check server logs`);
    }
}
