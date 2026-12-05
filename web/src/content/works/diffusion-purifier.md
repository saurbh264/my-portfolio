---
link: https://github.com/saurbh264/Efficient-Diffusion-Adversarial-Purification
---

## The problem

Diffusion purification can clean an input before it reaches a classifier, but the denoising passes make it expensive to run at inference time. This IIT Mandi project tested both the defense and ways to reduce that cost.

## How it works

The purifier optimizes a latent representation at test time with a spherical Gaussian constraint. It decodes the optimized latent into a purified input for a frozen classifier. The team also tested structured pruning and fine-tuning of the NCSN++ U-Net, then used DeepCache to accelerate inference.

## Benchmark

For CIFAR-10, the repository reports results under PGD-20 at ε = 8/255 with EOT = 5. Its recommended 25% pruning configuration cut image latency from **68.5 ms to 33.4 ms** and retained **84.96% robust accuracy**, compared with **87.89%** for the unpruned baseline. The model went from 106.6M to 61.8M parameters. More aggressive pruning reached 3.66× compression but reduced robust accuracy to 75.20%.

[Benchmark and evaluation setup](https://github.com/saurbh264/Efficient-Diffusion-Adversarial-Purification/blob/master/README.md#key-results)
