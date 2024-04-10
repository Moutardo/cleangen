type PrompterType = "checkbox" | "list";

export type Prompter = ({
    question: string;
    name: string,
}) &
    ({
        type: "input",
    } |
    {
        type: PrompterType,
        options: string[]
    });