# Îlot v14 — Prévient l'îlot quand une commande longue (git push, build, deploy) se termine (bash)
# Idempotent : peut être sourcé plusieurs fois sans dupliquer PROMPT_COMMAND.

if [ -z "${_ILOT_SHELL_HOOK_LOADED:-}" ] && command -v gdbus >/dev/null 2>&1; then
    _ILOT_SHELL_HOOK_LOADED=1
    PS0='${_ilot_x[$((_ilot_start=SECONDS,0))]}'

    _ilot_done() {
        local status=$?
        if [ -n "${_ilot_start:-}" ]; then
            local seconds=$((SECONDS - _ilot_start))
            unset _ilot_start
            local name=""
            if command -v history >/dev/null 2>&1; then
                name=$(HISTTIMEFORMAT= history 1 2>/dev/null | awk '{print $2}' | tr -cd 'A-Za-z0-9._:-')
            fi
            [ -z "$name" ] && name="commande"
            case "$name" in
                vim|vi|nvim|nano|less|more|man|ssh|top|htop|btop|tmux|screen)
                    return "$status"
                    ;;
            esac
            if [ "$seconds" -ge 3 ]; then
                gdbus emit --session \
                    --object-path /org/ilot \
                    --signal org.ilot.Command.Done \
                    "$name" "$status" "$seconds" >/dev/null 2>&1 || true
            fi
        fi
        return "$status"
    }

    case ";${PROMPT_COMMAND:-};" in
        *";_ilot_done;"*) ;;
        *) PROMPT_COMMAND="_ilot_done${PROMPT_COMMAND:+;$PROMPT_COMMAND}" ;;
    esac
fi
