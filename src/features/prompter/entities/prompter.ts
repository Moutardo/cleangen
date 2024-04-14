type PrompterType = "checkbox" | "list";

export type Prompter<O> = ({
    question: string;
    name: O,
}) &
    ({
        type: "input",
    } |
    {
        type: PrompterType,
        options: string[]
    });