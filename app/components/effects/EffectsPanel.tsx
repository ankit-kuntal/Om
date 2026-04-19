'use client';

import React, { useState } from 'react';
import {
  effectsLibrary,
  getEffectCategories,
  getEffectsByCategory,
  type VideoEffect,
  type EffectParameter,
} from '~/lib/effects/effects';
import { Button } from '~/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Slider } from '~/components/ui/slider';
import {
  Sun,
  Contrast,
  Palette,
  RefreshCw,
  Image,
  Eye,
  Zap,
  Focus,
  Wind,
  Aperture,
  Smile,
  Trash2,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Sun: <Sun className="w-4 h-4" />,
  Contrast: <Contrast className="w-4 h-4" />,
  Palette: <Palette className="w-4 h-4" />,
  RefreshCw: <RefreshCw className="w-4 h-4" />,
  Image: <Image className="w-4 h-4" />,
  Eye: <Eye className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Focus: <Focus className="w-4 h-4" />,
  Wind: <Wind className="w-4 h-4" />,
  Aperture: <Aperture className="w-4 h-4" />,
  Smile: <Smile className="w-4 h-4" />,
  Trash2: <Trash2 className="w-4 h-4" />,
};

interface EffectsPanelProps {
  onApplyEffect: (effect: VideoEffect, parameters: Record<string, number | string>) => void;
}

/**
 * Effects library panel for browsing and applying video effects
 * Organized by category with adjustable parameters
 */
export const EffectsPanel: React.FC<EffectsPanelProps> = ({ onApplyEffect }) => {
  const [selectedEffect, setSelectedEffect] = useState<string | null>(null);
  const [effectParameters, setEffectParameters] = useState<Record<string, number | string>>({});
  const categories = getEffectCategories();

  const selectedEffectData = selectedEffect
    ? effectsLibrary.find(e => e.id === selectedEffect)
    : null;

  const handleSelectEffect = (effect: VideoEffect) => {
    setSelectedEffect(effect.id);

    // Initialize parameters with defaults
    const params: Record<string, number | string> = {};
    effect.parameters.forEach(param => {
      params[param.name] = param.default;
    });
    setEffectParameters(params);
  };

  const handleParameterChange = (paramName: string, value: number | string) => {
    setEffectParameters(prev => ({
      ...prev,
      [paramName]: value,
    }));
  };

  const handleApplyEffect = () => {
    if (selectedEffectData) {
      onApplyEffect(selectedEffectData, effectParameters);
    }
  };

  const renderParameterInput = (param: EffectParameter, value: number | string) => {
    switch (param.type) {
      case 'slider':
        return (
          <div key={param.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">{param.label}</label>
              <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                {value}
                {param.unit}
              </span>
            </div>
            <Slider
              value={[Number(value)]}
              onValueChange={([v]) => handleParameterChange(param.name, v)}
              min={param.min || 0}
              max={param.max || 100}
              step={1}
              className="w-full"
            />
          </div>
        );

      case 'color':
        return (
          <div key={param.name} className="space-y-2">
            <label className="text-xs font-medium">{param.label}</label>
            <input
              type="color"
              value={String(value)}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
              className="w-full h-8 rounded cursor-pointer"
            />
          </div>
        );

      case 'dropdown':
        return (
          <div key={param.name} className="space-y-2">
            <label className="text-xs font-medium">{param.label}</label>
            <select
              value={String(value)}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
              className="w-full h-8 rounded border border-border bg-background px-2 text-xs"
            >
              <option value="">Select...</option>
            </select>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Effects</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Add effects to selected clip
        </p>
      </div>

      {!selectedEffectData ? (
        <>
          <Tabs defaultValue={categories[0]} className="flex-1 flex flex-col">
            {/* Category tabs */}
            <div className="px-3 pt-3 border-b border-border overflow-x-auto">
              <TabsList className="grid grid-cols-4 h-8 bg-transparent p-0 w-full">
                {categories.map(category => (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className="h-7 text-xs capitalize data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Effects grid */}
            <ScrollArea className="flex-1">
              {categories.map(category => (
                <TabsContent key={category} value={category} className="p-3 space-y-2">
                  {getEffectsByCategory(category as any).map(effect => (
                    <button
                      key={effect.id}
                      onClick={() => handleSelectEffect(effect)}
                      className="w-full p-2 text-left rounded-lg border bg-muted/30 border-border hover:bg-muted/50 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        {effect.icon && (
                          <div className="flex-shrink-0">
                            {iconMap[effect.icon] || (
                              <div className="w-4 h-4 bg-muted rounded" />
                            )}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{effect.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {effect.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </TabsContent>
              ))}
            </ScrollArea>
          </Tabs>
        </>
      ) : (
        // Effect parameters view
        <>
          <div className="p-3 border-b border-border">
            <button
              onClick={() => {
                setSelectedEffect(null);
                setEffectParameters({});
              }}
              className="text-xs text-primary hover:underline"
            >
              ← Back to effects
            </button>
            <h4 className="text-sm font-semibold mt-2">{selectedEffectData.name}</h4>
            <p className="text-xs text-muted-foreground">
              {selectedEffectData.description}
            </p>
          </div>

          <ScrollArea className="flex-1 p-3 space-y-4">
            {selectedEffectData.parameters.map(param => (
              <div key={param.name} className="space-y-2">
                {renderParameterInput(param, effectParameters[param.name] ?? param.default)}
              </div>
            ))}
          </ScrollArea>

          <div className="p-3 border-t border-border bg-muted/30">
            <Button onClick={handleApplyEffect} className="w-full h-8 text-xs" size="sm">
              Apply Effect
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
