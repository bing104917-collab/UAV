<template>
  <div class="charData" ref="barchartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';

// 提取常量
const ANIMATION_DURATION = 1000;
const ANIMATION_INTERVAL = 5000;

const barchartRef = ref<HTMLDivElement | null>(null);

onMounted(() => {
  if (barchartRef.value) {
    const spec = {
      type: 'bar',
      background: 'transparent',
      xField: ['10002'],
      yField: ['OCxMNY4j86cy', '10001'],
      direction: 'horizontal',
      seriesField: '30001',
      animation: true,
      animationAppear: {
        bar: {
          type: 'growWidthIn',
          oneByOne: false,
          duration: ANIMATION_DURATION,
          loop: false
        }
      },
      animationNormal: {
        bar: [
          {
            type: 'moveIn',
            options: {
              direction: 'y',
              orient: 'negative',
              excludeChannels: ['y'],
              point: (datum, element, opt, ctx) => {
                const channel = 'y';
                const size = 'height';
                const channelAttr = element.getGraphicAttribute(channel);
                return { [channel]: channelAttr + opt[size] };
              }
            },
            startTime: ANIMATION_INTERVAL,
            easing: 'linear',
            duration: ANIMATION_DURATION,
            delayAfter: ANIMATION_INTERVAL + ANIMATION_DURATION,
            loop: true,
            controlOptions: {
              immediatelyApply: false
            }
          },
          {
            loop: true,
            startTime: ANIMATION_INTERVAL,
            delay: ANIMATION_DURATION,
            delayAfter: ANIMATION_INTERVAL,
            duration: ANIMATION_DURATION,
            easing: 'linear',
            customParameters: {
              attribute: {
                fill: {
                  gradient: 'linear',
                  x0: 0,
                  x1: 6.123233995736766e-17,
                  y1: 0,
                  y0: 1,
                  stops: [
                    {
                      offset: 0,
                      color: 'rgba(255,255,255,0)'
                    },
                    {
                      offset: 1,
                      color: 'rgba(255,255,255,0.3)'
                    }
                  ]
                },
                blur: 0,
                shadowColor: 'rgba(0,0,0,0)'
              }
            }
          }
        ]
      },
      padding: {
        left: 6,
        right: 6,
        top: 6,
        bottom: 6
      },

      barWidth: '60%',
      barBackground: {
        fieldLevel: 0,
        visible: false,
        interactive: false,
        style: {
          cornerRadius: 0,
          fill: 'rgba(255,255,255,1)',
          fillOpacity: 0.25
        }
      },
      scales: [
        {
          id: 'gradientFillStop0',
          type: 'ordinal',
          range: [
            'rgba(0,110,255,0.2)',
            'rgba(0,229,229,0.2)',
            'rgba(46,85,234,0.2)',
            'rgba(184,231,254,0.2)',
            'rgba(0,214,137,0.2)',
            'rgba(183,249,245,0.2)',
            'rgba(251,204,113,0.2)',
            'rgba(244,110,80,0.2)'
          ],
          label: {
            style: {
              fill: '#53e6b4',  // 标签文字颜色
              fontSize: 24    // 标签文字大小
            }
          },
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        },
        {
          id: 'gradientFillStop1',
          type: 'ordinal',
          range: [
            'rgb(0,110,255)',
            'rgb(0,229,229)',
            'rgb(46,85,234)',
            'rgb(184,231,254)',
            'rgb(0,214,137)',
            'rgb(183,249,245)',
            'rgb(251,204,113)',
            'rgb(244,110,80)'
          ],
          label: {
            style: {
              fill: '#53e6b4',  // 标签文字颜色
              fontSize: 24    // 标签文字大小
            }
          },
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        },
        {
          id: 'gradientStrokeStop0',
          type: 'ordinal',
          range: [
            'rgba(51, 139, 255, 0.2)',
            'rgba(25, 255, 255, 0.2)',
            'rgba(92, 123, 239, 0.2)',
            'rgba(234, 248, 255, 0.2)',
            'rgba(10, 255, 167, 0.2)',
            'rgba(230, 253, 252, 0.2)',
            'rgba(252, 222, 163, 0.2)',
            'rgba(247, 150, 128, 0.2)'
          ],
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        },
        {
          id: 'gradientStrokeStop1',
          type: 'ordinal',
          range: [
            'rgba(51, 139, 255, 1)',
            'rgba(25, 255, 255, 1)',
            'rgba(92, 123, 239, 1)',
            'rgba(234, 248, 255, 1)',
            'rgba(10, 255, 167, 1)',
            'rgba(230, 253, 252, 1)',
            'rgba(252, 222, 163, 1)',
            'rgba(247, 150, 128, 1)'
          ],
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        },
        {
          id: 'gradientX1',
          type: 'ordinal',
          range: [1, 1, 1, 1, 1, 1, 1, 1],
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        },
        {
          id: 'gradientY1',
          type: 'ordinal',
          range: [1, 1, 1, 1, 1, 1, 1, 1],
          domain: [
            {
              dataId: 'data',
              fields: ['30001']
            }
          ]
        }
      ],
      bar: {
        state: {
          hover: {
            cursor: 'pointer',
            fillOpacity: 0.8,
            stroke: '#58595B',
            lineWidth: 1,
            zIndex: 500
          },
          selected: {
            cursor: 'pointer',
            fillOpacity: 1,
            stroke: '#58595B',
            lineWidth: 1
          },
          selected_reverse: {
            fillOpacity: 0.3,
            lineWidth: 0.3
          }
        },
        style: {
          cornerRadius: 0,
          fill: {
            gradient: 'linear',
            x0: 0,
            y0: 1,
            x1: (datum, context) => {
              return context.vchart.getChart()._globalScale.getScale('gradientX1').scale(datum['30001']);
            },
            y1: (datum, context) => {
              return context.vchart.getChart()._globalScale.getScale('gradientY1').scale(datum['30001']);
            },
            stops: [
              {
                offset: 0,
                color: (datum, context) => {
                  return context.vchart.getChart()._globalScale.getScale('gradientFillStop0').scale(datum['30001']);
                }
              },
              {
                offset: 1,
                color: (datum, context) => {
                  return context.vchart.getChart()._globalScale.getScale('gradientFillStop1').scale(datum['30001']);
                }
              }
            ]
          },
          lineWidth: 2,
          stroke: {
            gradient: 'linear',
            x0: 0,
            y0: 1,
            x1: (datum, context) => {
              return context.vchart.getChart()._globalScale.getScale('gradientX1').scale(datum['30001']);
            },
            y1: (datum, context) => {
              return context.vchart.getChart()._globalScale.getScale('gradientY1').scale(datum['30001']);
            },
            stops: [
              {
                offset: 0,
                color: (datum, context) => {
                  return context.vchart.getChart()._globalScale.getScale('gradientFillStop0').scale(datum['30001']);
                }
              },
              {
                offset: 1,
                color: (datum, context) => {
                  return context.vchart.getChart()._globalScale.getScale('gradientFillStop1').scale(datum['30001']);
                }
              }
            ]
          }
        }
      },
      stackInverse: true,
      axes: [
        {
          type: 'band',
          tick: {
            style: {
              strokeOpacity: 0.2
            }
          },
          grid: {
            visible: false
          },
          orient: 'left',
          visible: true,
          domainLine: {
            visible: false
          },
          title: {
            visible: false
          },
          label: {
            visible: true,
            style: {
              fontSize: 12,
              fill: 'rgba(255,255,255,0.65)'
            }
          },
          background: {
            visible: true,
            state: {
              hover: {
                fillOpacity: 0.08,
                fill: '#141414'
              },
              hover_reverse: {
                fillOpacity: 0.08,
                fill: '#141414'
              }
            }
          }
        },
        {
          type: 'linear',
          tick: {
            size: 4,
            visible: true,
            style: (...args) => {
              return {
                lineWidth: args[1] === 0 || args[1] === args[3].length - 1 ? 2 : 0,
                stroke: 'rgba(0,110,255,1)'
              };
            }
          },
          grid: {
            visible: true,
            style: (...args) => {
              return {
                stroke: 'rgba(255,255,255,0.15)',
                lineWidth: 1,
                lineDash: args[1] === 0 || args[1] === 4 ? [] : [3, 3]
              };
            }
          },
          orient: 'bottom',
          visible: true,
          domainLine: {
            visible: false
          },
          title: {
            visible: false
          },
          label: {
            visible: true,
            style: {
              fontSize: 12,
              fill: 'rgba(255,255,255,0.65)',
              formatMethod: text => text + '.00'
            }
          },
          background: {
            visible: true,
            state: {
              hover: {
                fillOpacity: 0.08,
                fill: '#141414'
              },
              hover_reverse: {
                fillOpacity: 0.08,
                fill: '#141414'
              }
            }
          }
        },
        {
          type: 'linear',
          tick: {
            size: 4,
            visible: true,
            style: (...args) => {
              return {
                lineWidth: args[1] === 0 || args[1] === args[3].length - 1 ? 2 : 0,
                stroke: 'rgba(0,110,255,1)'
              };
            }
          },
          grid: {
            visible: false
          },
          orient: 'top',
          visible: true,
          domainLine: {
            visible: false
          },
          title: {
            visible: false
          },
          label: {
            visible: true,
            style: {
              visible: false,
              fontSize: 12,
              fill: 'rgba(255,255,255,0.65)'
            }
          },
          background: {
            visible: true,
            state: {
              hover: {
                fillOpacity: 0.08,
                fill: '#141414'
              },
              hover_reverse: {
                fillOpacity: 0.08,
                fill: '#141414'
              }
            }
          }
        }
      ],
      legends: [
        {
          type: 'discrete',
          visible: true,
          orient: 'top',
          position: 'end',
          item: {
            label: {
              style: {
                fontSize: 12,
                fill: 'rgba(255,255,255,0.45)'
              }
            },
            shape: {
              style: {
                lineWidth: 0,
                symbolType: 'square',
                size: 12
              }
            }
          }
        }
      ],
      tooltip: {
        visible: true,
        renderMode: 'canvas',
        mark: {
          visible: true,
          updateContent: (prev, datum, context) => {
            prev.forEach(p => {
              p.value = p.value + '.00';
            });
            return prev;
          }
        },
        style: {
          panel: {
            backgroundColor: 'rgba(8, 28, 48, 0.95)'
          },
          titleLabel: {
            fontSize: 14,
            fontColor: '#FFF'
          },
          keyLabel: {
            fontSize: 12,
            fontColor: 'rgba(255,255,255,0.65)'
          },
          valueLabel: {
            fontSize: 12,
            fontColor: '#FFF'
          }
        }
      },
      
      data: [
        {
          id: 'data',
          values: [
            {
              10001: 'Profit',
              10002: 20,
              10003: 'XU0wVG43cGL7',
              30001: '2023',
              OCxMNY4j86cy: 'Labels',
              XU0wVG43cGL7: 20,
              vGTOlXqnCrc3: '2023'
            },
            {
              10001: 'Profit',
              10002: 44,
              10003: 'XU0wVG43cGL7',
              30001: '2022',
              OCxMNY4j86cy: 'Labels',
              XU0wVG43cGL7: 44,
              vGTOlXqnCrc3: '2022'
            },
            {
              10001: 'Profit',
              10002: 15,
              10003: 'XU0wVG43cGL7',
              30001: '2023',
              OCxMNY4j86cy: 'Tables',
              XU0wVG43cGL7: 15,
              vGTOlXqnCrc3: '2023'
            },
            {
              10001: 'Profit',
              10002: 20,
              10003: 'XU0wVG43cGL7',
              30001: '2022',
              OCxMNY4j86cy: 'Tables',
              XU0wVG43cGL7: 20,
              vGTOlXqnCrc3: '2022'
            },
            {
              10001: 'Profit',
              10002: 50,
              10003: 'XU0wVG43cGL7',
              30001: '2023',
              OCxMNY4j86cy: 'Storage',
              XU0wVG43cGL7: 50,
              vGTOlXqnCrc3: '2023'
            },
            {
              10001: 'Profit',
              10002: 65,
              10003: 'XU0wVG43cGL7',
              30001: '2022',
              OCxMNY4j86cy: 'Storage',
              XU0wVG43cGL7: 65,
              vGTOlXqnCrc3: '2022'
            },
            {
              10001: 'Profit',
              10002: 15,
              10003: 'XU0wVG43cGL7',
              30001: '2023',
              OCxMNY4j86cy: 'Furn',
              XU0wVG43cGL7: 15,
              vGTOlXqnCrc3: '2023'
            },
            {
              10001: 'Profit',
              10002: 40,
              10003: 'XU0wVG43cGL7',
              30001: '2022',
              OCxMNY4j86cy: 'Furn',
              XU0wVG43cGL7: 40,
              vGTOlXqnCrc3: '2022'
            },
           
          ],
          
        }
      ]
    };

    const vchart = new VChart(spec, { dom: barchartRef.value });
    vchart.renderSync();
  }
});
</script>

<style scoped lang="less">
.charData {
  width:90%;
  height: 95%;
  margin-right: 10%;
}
</style>