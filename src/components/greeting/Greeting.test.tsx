import { render } from "@testing-library/react";
import { Greeting } from "./Greeting";

describe('Урок 1: Greeting — базовый рендеринг и запросы', () => {
  test('показывает приветствие гостя, если имя не передано', () => {
    render(<Greeting />)
    
  })
});
