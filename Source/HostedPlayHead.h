#pragma once

#include <JuceHeader.h>

// Hosted plug-ins may ask for transport from a UI timer, after the DAW's
// block-scoped playhead has expired. Only expose a processor-owned snapshot.
class HostedPlayHead final : public juce::AudioPlayHead
{
public:
    void capture(juce::AudioPlayHead* source)
    {
        const auto next = source != nullptr ? source->getPosition()
                                            : juce::Optional<PositionInfo>{};
        const juce::SpinLock::ScopedTryLockType guard(lock);
        if (guard.isLocked())
            position = next;
    }

    juce::Optional<PositionInfo> getPosition() const override
    {
        const juce::SpinLock::ScopedTryLockType guard(lock);
        return guard.isLocked() ? position : juce::Optional<PositionInfo>{};
    }

private:
    mutable juce::SpinLock lock;
    juce::Optional<PositionInfo> position;
};
