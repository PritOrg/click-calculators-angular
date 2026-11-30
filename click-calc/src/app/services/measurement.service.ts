import { Injectable } from '@angular/core';
import {
  LengthUnit,
  WeightUnit,
  AreaUnit,
  VolumeUnit,
  MeasurementConversion,
  UnitSystem,
} from '../shared/interfaces/locale.interfaces';
import { LocaleService } from './locale.service';

/**
 * MeasurementService — converts between metric, imperial, and Indian regional units.
 *
 * Indian regional units supported:
 *   • Area: bigha (UP, Bihar, West Bengal, Assam, Punjab), guntha, cent, ground
 *   • Weight: tola, bhori, ratti (gold/silver)
 *
 * Conversion strategy: all values convert to a base SI unit first, then to target.
 */
@Injectable({
  providedIn: 'root',
})
export class MeasurementService {
  constructor(private localeService: LocaleService) {}

  /** Get current locale config. */
  private get locale() {
    return this.localeService.getLocale();
  }

  // ========================================================================
  // LENGTH — base unit: meter
  // ========================================================================
  private readonly LENGTH_TO_METER: Record<LengthUnit, number> = {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    mile: 1609.344,
  };

  convertLength(value: number, from: LengthUnit, to: LengthUnit): MeasurementConversion {
    const inMeters = value * this.LENGTH_TO_METER[from];
    const result = inMeters / this.LENGTH_TO_METER[to];
    return this.buildConversion('length', from, to, value, result);
  }

  // ========================================================================
  // WEIGHT — base unit: kilogram
  // ========================================================================
  private readonly WEIGHT_TO_KG: Record<WeightUnit, number> = {
    g: 0.001,
    kg: 1,
    tonne: 1000,
    oz: 0.0283495,
    lb: 0.453592,
    stone: 6.35029,
    tola: 0.0116638, // 1 tola ≈ 11.6638 g (Indian gold weight)
    bhori: 0.0116638, // 1 bhori = 1 tola (Bengali)
    ratti: 0.0001215, // 1 ratti ≈ 0.1215 mg (traditional Indian)
  };

  convertWeight(value: number, from: WeightUnit, to: WeightUnit): MeasurementConversion {
    const inKg = value * this.WEIGHT_TO_KG[from];
    const result = inKg / this.WEIGHT_TO_KG[to];
    return this.buildConversion('weight', from, to, value, result);
  }

  // ========================================================================
  // AREA — base unit: square meter
  // Indian regional bigha varies by state:
  //   UP: 27,000 sq ft | Bihar: 27,225 sq ft | WB/Assam: 14,400 sq ft | Punjab: 9,000 sq ft
  //   1 guntha = 1,089 sq ft | 1 cent = 435.6 sq ft | 1 ground = 2,400 sq ft
  // ========================================================================
  private readonly AREA_TO_SQ_M: Record<AreaUnit, number> = {
    'sq-mm': 0.000001,
    'sq-cm': 0.0001,
    'sq-m': 1,
    hectare: 10000,
    'sq-km': 1000000,
    'sq-in': 0.00064516,
    'sq-ft': 0.092903,
    'sq-yd': 0.836127,
    acre: 4046.8564224,
    'sq-mile': 2589988.11,
    // Indian regional (state-specific bigha defaults to UP = 27,000 sq ft)
    'bigha-up': 27000 * 0.092903,
    'bigha-bihar': 27225 * 0.092903,
    'bigha-west-bengal': 14400 * 0.092903,
    'bigha-assam': 14400 * 0.092903,
    'bigha-punjab': 9000 * 0.092903,
    guntha: 1089 * 0.092903,
    cent: 435.6 * 0.092903,
    ground: 2400 * 0.092903,
  };

  convertArea(value: number, from: AreaUnit, to: AreaUnit): MeasurementConversion {
    const inSqM = value * this.AREA_TO_SQ_M[from];
    const result = inSqM / this.AREA_TO_SQ_M[to];
    return this.buildConversion('area', from, to, value, result);
  }

  // ========================================================================
  // VOLUME — base unit: litre
  // ========================================================================
  private readonly VOLUME_TO_LITRE: Record<VolumeUnit, number> = {
    ml: 0.001,
    litre: 1,
    'fl-oz': 0.0295735,
    gallon: 3.78541,
    cup: 0.24,
    tablespoon: 0.0147868,
    teaspoon: 0.00492892,
  };

  convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): MeasurementConversion {
    const inLitres = value * this.VOLUME_TO_LITRE[from];
    const result = inLitres / this.VOLUME_TO_LITRE[to];
    return this.buildConversion('volume', from, to, value, result);
  }

  // ========================================================================
  // TEMPERATURE — special (non-linear)
  // ========================================================================
  convertTemperature(
    value: number,
    from: 'celsius' | 'fahrenheit' | 'kelvin',
    to: 'celsius' | 'fahrenheit' | 'kelvin'
  ): MeasurementConversion {
    let inCelsius: number;
    switch (from) {
      case 'celsius':
        inCelsius = value;
        break;
      case 'fahrenheit':
        inCelsius = ((value - 32) * 5) / 9;
        break;
      case 'kelvin':
        inCelsius = value - 273.15;
        break;
    }
    let result: number;
    switch (to) {
      case 'celsius':
        result = inCelsius;
        break;
      case 'fahrenheit':
        result = (inCelsius * 9) / 5 + 32;
        break;
      case 'kelvin':
        result = inCelsius + 273.15;
        break;
    }
    return {
      from: from.charAt(0).toUpperCase() + from.slice(1),
      to: to.charAt(0).toUpperCase() + to.slice(1),
      fromValue: value,
      toValue: Number(result.toFixed(4)),
      system: 'metric',
      precision: 4,
    };
  }

  /** Get available length units for the current measurement system. */
  getAvailableLengthUnits(): LengthUnit[] {
    if (this.locale.measurementSystem === 'imperial') {
      return ['in', 'ft', 'yd', 'mile'];
    }
    if (this.locale.measurementSystem === 'metric') {
      return ['mm', 'cm', 'm', 'km'];
    }
    return ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mile']; // dual
  }

  /** Get available weight units. */
  getAvailableWeightUnits(): WeightUnit[] {
    return ['g', 'kg', 'tonne', 'oz', 'lb', 'stone', 'tola', 'bhori', 'ratti'];
  }

  /** Get available area units including Indian regional. */
  getAvailableAreaUnits(): AreaUnit[] {
    const base: AreaUnit[] = [
      'sq-mm',
      'sq-cm',
      'sq-m',
      'hectare',
      'sq-km',
      'sq-in',
      'sq-ft',
      'sq-yd',
      'acre',
      'sq-mile',
    ];
    const indian: AreaUnit[] = [
      'bigha-up',
      'bigha-bihar',
      'bigha-west-bengal',
      'bigha-assam',
      'bigha-punjab',
      'guntha',
      'cent',
      'ground',
    ];
    return this.locale.code === 'en-IN' || this.locale.measurementSystem === 'dual' ? [...base, ...indian] : base;
  }

  /** Get available volume units. */
  getAvailableVolumeUnits(): VolumeUnit[] {
    return ['ml', 'litre', 'fl-oz', 'gallon', 'cup', 'tablespoon', 'teaspoon'];
  }

  /** Get state-specific bigha label. */
  getBighaLabel(state: 'up' | 'bihar' | 'west-bengal' | 'assam' | 'punjab'): string {
    const labels: Record<string, string> = {
      up: 'Bigha (Uttar Pradesh)',
      bihar: 'Bigha (Bihar)',
      'west-bengal': 'Bigha (West Bengal)',
      assam: 'Bigha (Assam)',
      punjab: 'Bigha (Punjab/Haryana)',
    };
    return labels[state] || 'Bigha';
  }

  private buildConversion(
    _type: string,
    from: string,
    to: string,
    fromValue: number,
    toValue: number
  ): MeasurementConversion {
    return {
      from,
      to,
      fromValue,
      toValue: Number(toValue.toFixed(6)),
      system: this.locale.measurementSystem as UnitSystem,
      precision: 6,
    };
  }
}
