
import re
import time

from dotenv import load_dotenv
from langchain.agents import create_agent
from langchain_core.messages import HumanMessage

from agent.graph import agent

# Load Gemini API key
load_dotenv()

# Conversation limits
MAX_TURNS = 6
MAX_HISTORY_CHARS = 24000

print("\n====================================")
print("       ECG PATIENT AI ASSISTANT")
print("====================================")
print("Ask questions about patient records.")
print("Type 'exit' to stop.\n")


def format_response(content):
    """Convert Gemini's structured text blocks into readable text."""

    if isinstance(content, str):
        return content

    if isinstance(content, list):
        text_parts = []

        for block in content:
            if isinstance(block, dict) and block.get("type") == "text":
                text_parts.append(block.get("text", ""))

        return "".join(text_parts)

    return str(content)


def trim_conversation_history(history):
    """
    Preserve recent complete conversation turns.
    Never cut a tool call away from its corresponding tool result.
    """

    turns = []
    current_turn = []

    for message in history:

        if getattr(message, "type", None) == "human":

            if current_turn:
                turns.append(current_turn)

            current_turn = [message]

        elif current_turn:
            current_turn.append(message)

    if current_turn:
        turns.append(current_turn)

    selected_turns = []
    total_chars = 0

    for turn in reversed(turns[-MAX_TURNS:]):

        turn_size = sum(
            len(str(getattr(message, "content", "")))
            + len(str(getattr(message, "tool_calls", "")))
            for message in turn
        )

        # Always preserve the newest turn.
        if selected_turns and total_chars + turn_size > MAX_HISTORY_CHARS:
            break

        selected_turns.append(turn)
        total_chars += turn_size

    selected_turns.reverse()

    return [
        message
        for turn in selected_turns
        for message in turn
    ]


def get_retry_delay(error):
    """Extract Gemini's suggested retry delay when available."""

    error_text = str(error)

    patterns = [
        r"retry(?:\s+in|\s+after)\s+([\d.]+)s",
        r"retryDelay['\"]?\s*:\s*['\"]?([\d.]+)s"
    ]

    for pattern in patterns:
        match = re.search(pattern, error_text, re.IGNORECASE)

        if match:
            return min(60, max(5, int(float(match.group(1))) + 2))

    return 20


def is_rate_limit_error(error):
    error_text = str(error).upper()

    return (
        "429" in error_text
        or "RESOURCE_EXHAUSTED" in error_text
    )


# Conversation history for this terminal session
messages = []

while True:

    user_input = input("You: ").strip()

    if user_input.lower() in ["exit", "quit"]:
        print("Assistant: Goodbye!")
        break

    if not user_input:
        continue

    # Keep the existing history safe if the request fails.
    previous_messages = messages.copy()

    # Add the latest user message.
    candidate_history = messages + [
        HumanMessage(content=user_input)
    ]

    # Limit the conversation sent to Gemini.
    candidate_history = trim_conversation_history(
        candidate_history
    )

    try:

        for attempt in range(2):

            try:
                result = agent.invoke({
                    "messages": candidate_history
                })

                messages = result["messages"]

                response = format_response(
                    messages[-1].content
                )

                print("\nAssistant:", response, "\n")
                break

            except Exception as error:

                if is_rate_limit_error(error) and attempt == 0:

                    wait_seconds = get_retry_delay(error)

                    print(
                        f"\nGemini rate limit reached. "
                        f"Retrying in {wait_seconds} seconds...\n"
                    )

                    time.sleep(wait_seconds)
                    continue

                raise

    except Exception as error:

        # Do not save failed requests into conversation history.
        messages = previous_messages

        if is_rate_limit_error(error):
            print(
                "\nGemini quota is still unavailable. "
                "Please check your API usage and try again later.\n"
            )
        else:
            print("\nError:", str(error), "\n")
