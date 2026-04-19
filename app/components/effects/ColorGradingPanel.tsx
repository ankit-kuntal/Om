'use client';

import React, { useState } from 'react';
import {
  lutLibrary,
  getLUTCategories,
  getLUTsByCategory,
  getLUTFilterString,
  type LUTPreset,
} from '~/lib/effects/lut';
import { Button } from '~/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Slider } from '~/components/ui/slider';
import { Plus, Minus, RotateCcw } from 'lucide-react';

interface ColorGradingPanelProps {
  onApplyLUT: (lut: LUTPreset) => void;
  currentLUT?: LUTPreset | null;
}

/**
 * Color grading panel with LUT presets and custom adjustments
 * Provides professional color grading tools
 */
export const ColorGradingPanel: React.FC<ColorGradingPanelProps> = ({
  onApplyLUT,
  currentLUT,
}) => {
  const [selectedLUT, setSelectedLUT] = useState<string | null>(null);
  const [customLUT, setCustomLUT] = useState<Partial<LUTPreset>>({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    temperature: 0,
    tint: 0,
    highlights: 0,
    shadows: 0,
    midtones: 0,
  });
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const categories = getLUTCategories();

  const handleSelectLUT = (lut: LUTPreset) => {
    setSelectedLUT(lut.id);
    onApplyLUT(lut);
  };

  const handleCustomAdjustment = (key: keyof Partial<LUTPreset>, value: number) => {
    setCustomLUT(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleApplyCustom = () => {
    const customPreset: LUTPreset = {
      id: 'custom-grade',
      name: 'Custom Grade',
      category: 'cinematic',
      description: 'Custom color grade',
      ...customLUT,
    };
    onApplyLUT(customPreset);
  };

  const handleReset = () => {
    setCustomLUT({
      brightness: 0,
      contrast: 0,
      saturation: 0,
      temperature: 0,
      tint: 0,
      highlights: 0,
      shadows: 0,
      midtones: 0,
    });
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Color Grading</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Professional color correction and LUT presets
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'presets' | 'custom')} className="flex-1 flex flex-col">
        {/* Tab buttons */}
        <div className="px-3 pt-3 border-b border-border">
          <TabsList className="grid grid-cols-2 h-8 bg-transparent p-0 w-full">
            <TabsTrigger
              value="presets"
              className="h-7 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Presets
            </TabsTrigger>
            <TabsTrigger
              value="custom"
              className="h-7 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Custom
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Presets tab */}
        <TabsContent value="presets" className="flex-1 flex flex-col p-0">
          <div className="px-3 pt-3 border-b border-border overflow-x-auto">
            <TabsList className="grid grid-cols-3 h-8 bg-transparent p-0 w-full gap-1">
              {categories.map(category => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="h-7 text-xs capitalize data-[state=active]:bg-primary data-[state=active]:text-primary-foreground whitespace-nowrap"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <ScrollArea className="flex-1 p-3 space-y-2">
            {categories.map(category => (
              <div key={category} className="space-y-2">
                {getLUTsByCategory(category).map(lut => {
                  const isSelected = selectedLUT === lut.id;
                  const filterStyle = getLUTFilterString(lut);

                  return (
                    <button
                      key={lut.id}
                      onClick={() => handleSelectLUT(lut)}
                      className={`w-full p-2 text-left rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-primary/10 border-primary'
                          : 'bg-muted/30 border-border hover:bg-muted/50'
                      }`}
                    >
                      {/* LUT preview */}
                      <div className="mb-2 h-10 rounded bg-gradient-to-r from-red-400 via-green-400 to-blue-400 border border-border/50"
                        style={{
                          filter: filterStyle,
                        }}
                      />

                      {/* LUT info */}
                      <div className="space-y-1">
                        <p className="text-xs font-medium">{lut.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lut.description}
                        </p>
                        {/* Adjustments display */}
                        {(lut.saturation !== 0 || lut.temperature !== 0) && (
                          <p className="text-xs text-primary/60">
                            {lut.saturation !== 0 && `Sat: ${lut.saturation}% `}
                            {lut.temperature !== 0 && `Temp: ${lut.temperature}°`}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </ScrollArea>
        </TabsContent>

        {/* Custom tab */}
        <TabsContent value="custom" className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-3 space-y-4">
            {/* Brightness */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Brightness</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.brightness}%
                </span>
              </div>
              <Slider
                value={[customLUT.brightness ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('brightness', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            {/* Contrast */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Contrast</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.contrast}%
                </span>
              </div>
              <Slider
                value={[customLUT.contrast ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('contrast', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            {/* Saturation */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Saturation</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.saturation}%
                </span>
              </div>
              <Slider
                value={[customLUT.saturation ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('saturation', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            {/* Temperature */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Temperature</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.temperature && customLUT.temperature > 0 ? '+' : ''}
                  {customLUT.temperature}°
                </span>
              </div>
              <Slider
                value={[customLUT.temperature ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('temperature', v)}
                min={-50}
                max={50}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                {customLUT.temperature && customLUT.temperature > 0
                  ? 'Warm'
                  : customLUT.temperature && customLUT.temperature < 0
                    ? 'Cool'
                    : 'Neutral'}
              </p>
            </div>

            {/* Tint */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Tint</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.tint && customLUT.tint > 0 ? '+' : ''}
                  {customLUT.tint}
                </span>
              </div>
              <Slider
                value={[customLUT.tint ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('tint', v)}
                min={-50}
                max={50}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                {customLUT.tint && customLUT.tint > 0
                  ? 'Magenta'
                  : customLUT.tint && customLUT.tint < 0
                    ? 'Green'
                    : 'Neutral'}
              </p>
            </div>

            {/* Highlights */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Highlights</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.highlights}%
                </span>
              </div>
              <Slider
                value={[customLUT.highlights ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('highlights', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            {/* Shadows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Shadows</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.shadows}%
                </span>
              </div>
              <Slider
                value={[customLUT.shadows ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('shadows', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            {/* Midtones */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Midtones</label>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                  {customLUT.midtones}%
                </span>
              </div>
              <Slider
                value={[customLUT.midtones ?? 0]}
                onValueChange={([v]) => handleCustomAdjustment('midtones', v)}
                min={-100}
                max={100}
                step={1}
              />
            </div>
          </ScrollArea>

          {/* Custom grade buttons */}
          <div className="p-3 border-t border-border bg-muted/30 space-y-2">
            <Button
              onClick={handleApplyCustom}
              className="w-full h-8 text-xs"
              size="sm"
            >
              Apply Custom Grade
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full h-8 text-xs"
              size="sm"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Reset
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
